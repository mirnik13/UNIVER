namespace Server
{
    public class ProcessingLogEntry
    {
        public DateTime Time { get; init; }
        public string ClientId { get; init; } = string.Empty;
        public string Operation { get; init; } = string.Empty;
        public string Phase { get; init; } = string.Empty;
        public string? TaskId { get; init; }
        public int ThreadId { get; init; }

        public override string ToString()
        {
            return $"[{Time:HH:mm:ss.fff}] {ClientId} → {Phase} (Op: {Operation}, TaskId: {TaskId}, ThreadId: {ThreadId})";
        }
    }
}
