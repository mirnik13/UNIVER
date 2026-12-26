import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import {
    fetchLlmSettings,
    updateLlmSettings,
    DEFAULT_API_URL,
} from "../../http/llmAPI";

const DEFAULT_SYSTEM_PROMPT =
    "Ты литературный критик. Напиши краткое саммари для книги на русском языке.";
const DEFAULT_MODEL = "local-model";

function mapSettingsRows(rows) {
    const map = {};
    (rows || []).forEach((r) => {
        map[r.SETTING_KEY] = r.SETTING_VALUE;
    });
    return {
        apiUrl: map.LLM_API_URL || DEFAULT_API_URL,
        systemPrompt:
            map.LLM_SYSTEM_PROMPT || map.LLM_PROMPT || DEFAULT_SYSTEM_PROMPT,
        model: map.LLM_MODEL || DEFAULT_MODEL,
        apiKey: map.LLM_API_KEY || "lm-studio",
    };
}

const LlmSettingsModal = ({ show, onHide }) => {
    const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
    const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
    const [model, setModel] = useState(DEFAULT_MODEL);
    const [apiKey, setApiKey] = useState("lm-studio");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!show) return;
        setLoading(true);
        fetchLlmSettings()
            .then((rows) => {
                const v = mapSettingsRows(rows);
                setApiUrl(v.apiUrl);
                setSystemPrompt(v.systemPrompt);
                setModel(v.model);
                setApiKey(v.apiKey);
            })
            .catch(() => {
                setApiUrl(DEFAULT_API_URL);
                setSystemPrompt(DEFAULT_SYSTEM_PROMPT);
                setModel(DEFAULT_MODEL);
                setApiKey("lm-studio");
            })
            .finally(() => setLoading(false));
    }, [show]);

    const handleSave = async () => {
        try {
            setSaving(true);
            await updateLlmSettings({ apiUrl, systemPrompt, model, apiKey });
            onHide();
        } catch (e) {
            alert(e.response?.data?.message || "Не удалось сохранить настройки");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered size="lg">
            <Modal.Header closeButton>
                <Modal.Title>Настройки ИИ</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {loading ? (
                    <div className="d-flex justify-content-center py-4">
                        <Spinner animation="border" />
                    </div>
                ) : (
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>URL API</Form.Label>
                            <Form.Control
                                type="url"
                                value={apiUrl}
                                onChange={(e) => setApiUrl(e.target.value)}
                                placeholder={DEFAULT_API_URL}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>API-ключ (Bearer для OpenAI-совместимых API; для LM Studio часто достаточно значения по умолчанию)</Form.Label>
                            <Form.Control
                                type="password"
                                autoComplete="off"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="lm-studio"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Системный промпт</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={4}
                                value={systemPrompt}
                                onChange={(e) => setSystemPrompt(e.target.value)}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Модель</Form.Label>
                            <Form.Control
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                placeholder={DEFAULT_MODEL}
                            />
                        </Form.Group>
                    </Form>
                )}
            </Modal.Body>
            <Modal.Footer>
                <Button variant="outline-secondary" onClick={onHide} disabled={saving}>
                    Закрыть
                </Button>
                <Button variant="primary" onClick={handleSave} disabled={loading || saving}>
                    {saving ? "Сохранение…" : "Сохранить"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default LlmSettingsModal;
