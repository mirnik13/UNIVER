namespace Server.Events
{
    public class LibraryEvent
    {
        public string Name { get; }
        public string Message { get; }
        public DateTime Date { get; }

        public LibraryEvent(string name, string message)
        {
            Name = name;
            Message = message;
            Date = DateTime.Now;
        }
    }
}
