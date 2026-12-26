namespace Server.Consensus
{
    public enum NodeStatus
    {
        AVAILABLE,
        FAILED
    }

    public enum NodeRole
    {
        FOLLOWER,
        LEADER
    }

    public class Node
    {
        public int Id { get; }
        public NodeStatus Status { get; set; } = NodeStatus.AVAILABLE;
        public NodeRole Role { get; set; } = NodeRole.FOLLOWER;

        public Node(int id)
        {
            Id = id;
        }

        // Имитация ответа на голосование
        public bool Vote()
        {
            // Узел голосует YES (true), только если он доступен
            return Status == NodeStatus.AVAILABLE;
        }
    }
}