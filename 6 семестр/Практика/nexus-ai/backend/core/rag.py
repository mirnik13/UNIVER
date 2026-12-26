"""Логика RAG (LangChain + OpenRouter)."""

from pathlib import Path

from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document as LCDocument
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

STORAGE_DIR = Path(__file__).resolve().parent.parent / "storage"
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
DEFAULT_MODEL_ID = "meta-llama/llama-3.3-70b-instruct:free"

_TEXT_EXTENSIONS = {".txt", ".md", ".text"}

_DEFAULT_SYSTEM_PROMPT = (
    "Ты универсальный AI-ассистент. Отвечай на любые вопросы пользователя "
    "понятно, дружелюбно и по делу. "
    "Если предоставлен контекст из базы знаний проекта — используй его в первую очередь. "
    "Если контекста нет или вопрос общий — отвечай на основе своих знаний."
)


class RAGManager:
    """Менеджер индексации документов и универсальных AI-запросов по проектам."""

    def __init__(self) -> None:
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
        )

    def _collection_name(self, project_id: int) -> str:
        return f"project_{project_id}"

    def _get_embeddings(self, api_key: str) -> OpenAIEmbeddings:
        return OpenAIEmbeddings(
            openai_api_key=api_key,
            base_url=OPENROUTER_BASE_URL,
        )

    def _get_llm(self, api_key: str, model_id: str) -> ChatOpenAI:
        return ChatOpenAI(
            openai_api_key=api_key,
            base_url=OPENROUTER_BASE_URL,
            model=model_id,
            temperature=0.7,
            default_headers={
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "Nexus AI",
            },
        )

    def _get_vector_store(self, project_id: int, api_key: str) -> Chroma:
        STORAGE_DIR.mkdir(parents=True, exist_ok=True)
        return Chroma(
            collection_name=self._collection_name(project_id),
            persist_directory=str(STORAGE_DIR),
            embedding_function=self._get_embeddings(api_key),
        )

    def _load_file(self, file_path: str | Path) -> list[LCDocument]:
        path = Path(file_path)

        if not path.exists():
            raise FileNotFoundError(f"Файл не найден: {path}")

        suffix = path.suffix.lower()

        if suffix == ".pdf":
            return PyPDFLoader(str(path)).load()

        if suffix in _TEXT_EXTENSIONS:
            text = path.read_text(encoding="utf-8")
            return [LCDocument(page_content=text, metadata={"source": str(path)})]

        raise ValueError(
            f"Неподдерживаемый формат: {suffix}. "
            f"Допустимы: .pdf, {', '.join(sorted(_TEXT_EXTENSIONS))}"
        )

    def _search_context(
        self,
        question: str,
        project_id: int,
        api_key: str,
        k: int,
    ) -> list[LCDocument]:
        try:
            vector_store = self._get_vector_store(project_id, api_key)
            docs = vector_store.similarity_search(question, k=k)
            return docs if docs else []
        except Exception:
            return []

    def delete_project_data(self, project_id: int) -> bool:
        """Удаляет Chroma-коллекцию проекта."""
        try:
            import chromadb

            client = chromadb.PersistentClient(path=str(STORAGE_DIR))
            name = self._collection_name(project_id)
            client.delete_collection(name)
            return True
        except Exception:
            return False

    def chromadb_status(self) -> str:
        """Проверяет доступность локального хранилища Chroma."""
        try:
            import chromadb

            STORAGE_DIR.mkdir(parents=True, exist_ok=True)
            client = chromadb.PersistentClient(path=str(STORAGE_DIR))
            _ = client.list_collections()
            return "online"
        except Exception as exc:
            return f"offline: {exc}"

    def ingest_file(
        self,
        file_path: str | Path,
        project_id: int,
        api_key: str,
    ) -> int:
        """Загружает файл, разбивает на чанки и сохраняет в Chroma-коллекцию проекта."""
        documents = self._load_file(file_path)
        chunks = self.text_splitter.split_documents(documents)

        if not chunks:
            return 0

        vector_store = self._get_vector_store(project_id, api_key)
        vector_store.add_documents(chunks)
        return len(chunks)

    def ask_question(
        self,
        question: str,
        project_id: int,
        api_key: str,
        *,
        model_id: str = DEFAULT_MODEL_ID,
        system_prompt: str | None = None,
        k: int = 4,
    ) -> str:
        """Отвечает на любой вопрос; при наличии базы знаний дополняет ответ контекстом."""
        relevant_docs = self._search_context(question, project_id, api_key, k)
        effective_system = system_prompt or _DEFAULT_SYSTEM_PROMPT

        if relevant_docs:
            context = "\n\n".join(doc.page_content for doc in relevant_docs)
            messages = [
                ("system", effective_system),
                (
                    "human",
                    "Контекст из базы знаний проекта:\n{context}\n\nВопрос пользователя: {question}",
                ),
            ]
            variables = {"context": context, "question": question}
        else:
            messages = [
                ("system", effective_system),
                ("human", "{question}"),
            ]
            variables = {"question": question}

        prompt = ChatPromptTemplate.from_messages(messages)
        chain = prompt | self._get_llm(api_key, model_id)
        response = chain.invoke(variables)
        return str(response.content)
