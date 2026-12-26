namespace Server.Consensus
{
    public class ConsensusCluster
    {
        private readonly List<Node> _nodes;
        private readonly int _majority;

        // Фоновая задача для heartbeat
        private CancellationTokenSource? _heartbeatCts;

        public ConsensusCluster()
        {
            _nodes = new List<Node>
            {
                new Node(1), new Node(2), new Node(3), new Node(4), new Node(5)
            };

            // Большинство для 5 узлов = 3
            _majority = (_nodes.Count / 2) + 1;

            LogStatus();
            ElectLeader();
            StartHeartbeat();
        }

        private void Log(string message)
        {
            Console.WriteLine($"[{DateTime.Now:HH:mm:ss.fff}] {message}");
        }

        public void LogStatus()
        {
            foreach (var node in _nodes)
            {
                Log($"Node {node.Id} → {node.Status}");
            }
        }

        // --- ВЫБОР ЛИДЕРА ---
        public void ElectLeader()
        {
            Log("Election started");

            // Сбрасываем роли
            foreach (var node in _nodes) node.Role = NodeRole.FOLLOWER;

            // Ищем доступный узел с МАКСИМАЛЬНЫМ ID
            var leader = _nodes
                .Where(n => n.Status == NodeStatus.AVAILABLE)
                .OrderByDescending(n => n.Id)
                .FirstOrDefault();

            if (leader != null)
            {
                leader.Role = NodeRole.LEADER;
                Log($"Node {leader.Id} elected as LEADER");
            }
            else
            {
                Log("No available nodes to elect a LEADER!");
            }
        }

        // --- ПРОВЕРКА ПУЛЬСА (Heartbeat) ---
        private void StartHeartbeat()
        {
            _heartbeatCts = new CancellationTokenSource();
            Task.Run(async () =>
            {
                while (!_heartbeatCts.Token.IsCancellationRequested)
                {
                    await Task.Delay(3000); // Проверяем каждые 3 секунды

                    var leader = _nodes.FirstOrDefault(n => n.Role == NodeRole.LEADER);
                    if (leader != null && leader.Status == NodeStatus.FAILED)
                    {
                        Log($"Node {leader.Id} → HEARTBEAT TIMEOUT");
                        Log($"Node {leader.Id} → FAILED");
                        Log("New election started");
                        ElectLeader();
                    }
                }
            }, _heartbeatCts.Token);
        }

        // --- ДОСТИЖЕНИЕ КОНСЕНСУСА (Голосование) ---
        public bool ProposeValue(string proposedValue)
        {
            var leader = _nodes.FirstOrDefault(n => n.Role == NodeRole.LEADER);
            if (leader == null || leader.Status == NodeStatus.FAILED)
            {
                Log("Cannot propose value: LEADER is dead or not elected.");
                return false;
            }

            Log($"Leader Node {leader.Id} → PROPOSE {proposedValue}");

            int yesVotes = 0;

            foreach (var node in _nodes)
            {
                // Лидер опрашивает всех (и себя в том числе)
                if (node.Status == NodeStatus.AVAILABLE)
                {
                    bool vote = node.Vote();
                    Log($"Node {node.Id} → YES");
                    yesVotes++;
                }
                else
                {
                    Log($"Node {node.Id} → NO RESPONSE");
                }
            }

            Log($"YES = {yesVotes}");
            Log($"Majority = {_majority}");

            if (yesVotes >= _majority)
            {
                Log("CONSENSUS ACHIEVED");
                return true;
            }
            else
            {
                Log("CONSENSUS NOT ACHIEVED");
                return false;
            }
        }

        // Методы для искусственного управления узлами (для экспериментов)
        public void FailNode(int id)
        {
            var node = _nodes.FirstOrDefault(n => n.Id == id);
            if (node != null) node.Status = NodeStatus.FAILED;
        }

        public void RestoreNode(int id)
        {
            var node = _nodes.FirstOrDefault(n => n.Id == id);
            if (node != null) node.Status = NodeStatus.AVAILABLE;
        }
    }
}