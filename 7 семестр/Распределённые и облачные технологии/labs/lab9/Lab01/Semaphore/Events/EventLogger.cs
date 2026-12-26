

namespace Server.Events
{
    internal static class EventLogger
    {
        internal static void Log(LibraryEvent libraryEvent)
        {
            Console.WriteLine(
                $"[EVENT] {libraryEvent.Name}: {libraryEvent.Message}");
        }
    }
}
