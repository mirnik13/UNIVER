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

        //имитация участие отдельного узла в голосовании
        public bool Vote()
        {
            return Status == NodeStatus.AVAILABLE;
        }
    }
}