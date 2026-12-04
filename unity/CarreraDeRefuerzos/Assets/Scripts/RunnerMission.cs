using System;
using System.Collections.Generic;

namespace H2O.Runner
{
    public enum Phase { Ready, Running, Question, Crossing, Won, Lost }
    public enum ObjectKind { Car, Rubble, Trap, Pod, PortalPod, Patrol }

    [Serializable]
    public sealed class Crossing
    {
        public int Table, Factor, Left, Right;
        public float Z;
        public int Product => Table * Factor;
    }

    [Serializable]
    public sealed class StreetObject
    {
        public ObjectKind Kind;
        public float X, Z, Width, ActivatedAt;
        public int Count;
        public bool Resolved, Activated;
    }

    [Serializable]
    public sealed class Joining
    {
        public int Source, Count, Placed;
        public float Age;
    }

    [Serializable]
    public sealed class MissionState
    {
        public int Version = 1, Seed, Table, Level, Troops = 12, Correct, Answered, NextGate, Side;
        public float X, Z, Target, Contact, Clock;
        public Phase Phase;
        public List<Joining> Recruits = new List<Joining>();
        public List<StreetObject> Street = new List<StreetObject>();
    }

    public readonly struct Signal
    {
        public readonly int Amount, Source;
        public readonly bool Enemy;
        public readonly string Message;

        public Signal(int amount, int source, bool enemy, string message)
        {
            Amount = amount;
            Source = source;
            Enemy = enemy;
            Message = message;
        }
    }

    public sealed class RunnerMission
    {
        public const int Lanes = 6;
        public const float LaneWidth = 2.15f;
        public const float HalfWidth = Lanes * LaneWidth / 2f;
        public const float MaxX = HalfWidth - .62f;
        public const float Speed = 9.5f;
        public const float Approach = 8.5f;
        public const float JoinDuration = 1.45f;
        public const int VisibleTroops = 45;
        public readonly MissionState State;
        public readonly Crossing[] Gates;
        public event Action<Signal> Changed;
        public float Finish => Gates[Gates.Length - 1].Z + 33f;
        public int Incoming
        {
            get
            {
                int count = 0;
                foreach (var group in State.Recruits) count += group.Count - group.Placed;
                return count;
            }
        }
        public int PatrolIndex { get; private set; } = -1;

        public RunnerMission(int seed, int table, int level, MissionState saved = null)
        {
            State = saved ?? new MissionState { Seed = seed, Table = Clamp(table, 0, 10), Level = Clamp(level, 1, 3) };
            Gates = CreateCourse(State.Seed, State.Table, State.Level, out var street);
            if (saved == null) State.Street = street;
        }

        public static float LaneX(int lane) => (lane - (Lanes - 1) / 2f) * LaneWidth;
        public static int Columns(int count) => Math.Min(7,(int)Math.Ceiling(Math.Sqrt(count * 1.25f)));
        public static float Spacing(int columns, float x) => Math.Min(.66f,(HalfWidth - .31f - Math.Abs(x)) / Math.Max(1f,(columns-1) * .5f));
        public static float Clamp(float value, float min, float max) => Math.Max(min, Math.Min(max, value));
        private static int Clamp(int value, int min, int max) => Math.Max(min, Math.Min(max, value));
        private static float MoveTowards(float from, float to, float maximum)
        {
            float delta = to - from;
            return Math.Abs(delta) <= maximum ? to : from + Math.Sign(delta) * maximum;
        }

        private struct CourseRandom
        {
            private uint value;
            public CourseRandom(int seed) { value = (uint)seed; }
            public int Next(int limit)
            {
                value = unchecked(value * 1664525u + 1013904223u);
                return (int)(((ulong)value * (uint)limit) >> 32);
            }
        }

        private static Crossing[] CreateCourse(int seed, int table, int level, out List<StreetObject> street)
        {
            var random = new CourseRandom(seed);
            var gates = new Crossing[level == 3 ? 5 : 4];
            street = new List<StreetObject>();
            var used = new HashSet<int>();
            int expected = 12;
            for (int i = 0; i < gates.Length; i++)
            {
                int times, factor;
                do
                {
                    times = table > 0 ? table : 1 + random.Next(10);
                    factor = 1 + random.Next(10);
                } while (!used.Add(times * 11 + factor));
                int distractor = times * (factor == 10 ? 9 : factor == 1 || random.Next(2) == 1 ? factor + 1 : factor - 1);
                bool left = random.Next(2) == 0;
                float z = 44f + i * 57f;
                gates[i] = new Crossing { Table = times, Factor = factor, Left = left ? times * factor : distractor,
                    Right = left ? distractor : times * factor, Z = z };
                AddHazard(street, ObjectKind.Car, LaneX(random.Next(Lanes)), z - 33f, 1.25f, 2 + level);
                AddHazard(street, ObjectKind.Pod, LaneX(random.Next(Lanes)), z - 24f, .73f, 3 + random.Next(4));
                AddHazard(street, ObjectKind.Rubble, LaneX(random.Next(Lanes)), z - 18f, 1.05f, 2 + level);
                AddHazard(street, ObjectKind.Trap, LaneX(1 + random.Next(4)), z - 12f, .87f, 3 + level);
                AddHazard(street, ObjectKind.PortalPod, 0, z + 1f, 1f, gates[i].Product);
                if (i % 2 == 1 || i == gates.Length - 1)
                {
                    // Correct answers substantially improve the chances against the next patrol.
                    int drones = Math.Max(5, expected + gates[i].Product / 2 - (level == 1 ? 4 : 0));
                    AddHazard(street, ObjectKind.Patrol, LaneX(2 + random.Next(2)), z + 17f, 0, drones);
                    expected = Math.Max(4, expected + gates[i].Product - drones);
                }
                else expected += gates[i].Product;
            }
            return gates;
        }

        private static void AddHazard(List<StreetObject> objects, ObjectKind kind, float x, float z, float width, int count)
        {
            objects.Add(new StreetObject { Kind = kind, X = x, Z = z, Width = width, Count = count });
        }

        public void Start() { if (State.Phase == Phase.Ready) State.Phase = Phase.Running; }

        public void Steer(float position)
        {
            if (State.Phase == Phase.Running || State.Phase == Phase.Question)
                State.Target = Clamp(position, -MaxX, MaxX);
        }

        public void Choose(int side)
        {
            if (State.Phase != Phase.Question || side < 0 || side > 1) return;
            State.Side = side;
            State.Contact = 0;
            State.Target = LaneX(side == 0 ? 1 : 4);
            State.Phase = Phase.Crossing;
        }

        public static float TrapX(StreetObject trap, float time) => trap.X + (float)Math.Sin(time * 2.6f + trap.Z * .12f) * 1.25f;
        public float PatrolZ(StreetObject patrol) => patrol.Activated && !patrol.Resolved
            ? State.Z + Math.Max(1.8f, 4f - State.Contact * 4f)
            : patrol.Z;

        public void Update(float delta)
        {
            if (!(delta > 0) || State.Phase == Phase.Ready || State.Phase == Phase.Won || State.Phase == Phase.Lost) return;
            delta = Math.Min(.0625f, delta);
            State.Clock += delta;
            State.X = MoveTowards(State.X, State.Target, 15f * delta);
            if (State.Phase == Phase.Question) return;
            float previous = State.Z;
            State.Z += Speed * delta;
            if (State.Phase == Phase.Running && State.NextGate < Gates.Length && State.Z >= Gates[State.NextGate].Z - Approach)
            {
                State.Z = Gates[State.NextGate].Z - Approach;
                State.Phase = Phase.Question;
            }
            else if (State.Phase == Phase.Crossing && State.Z >= Gates[State.NextGate].Z)
            {
                CompleteCrossing();
            }
            if (PatrolIndex < 0 || State.Street[PatrolIndex].Resolved) FindPatrol();
            PassObjects(previous, delta);
            AdvanceRecruits(delta);
            if (State.Troops == 0 && Incoming == 0)
            {
                State.Phase = Phase.Lost;
                Changed?.Invoke(new Signal(0, -1, false, "Escuadrón replegado"));
            }
            else if (State.Z >= Finish)
            {
                State.Phase = Phase.Won;
                Changed?.Invoke(new Signal(0, -1, false, "Misión cumplida"));
            }
        }

        private void CompleteCrossing()
        {
            var gate = Gates[State.NextGate];
            bool correct = (State.Side == 0 ? gate.Left : gate.Right) == gate.Product;
            if (correct)
            {
                int index = State.Street.FindIndex(item => item.Kind == ObjectKind.PortalPod && Math.Abs(item.Z - gate.Z - 1f) < .1f);
                State.Street[index].X = State.Target;
                OpenPod(index);
                State.Correct++;
            }
            State.NextGate++;
            State.Answered++;
            State.Phase = Phase.Running;
            Changed?.Invoke(new Signal(0, -1, false, correct ? $"¡Correcto! +{gate.Product} refuerzos" : $"{gate.Table} × {gate.Factor} = {gate.Product}"));
        }

        private void FindPatrol()
        {
            PatrolIndex = State.Street.FindIndex(item => item.Kind == ObjectKind.Patrol && !item.Resolved && item.Z - State.Z < 49f);
        }

        private void PassObjects(float previous, float delta)
        {
            for (int i = 0; i < State.Street.Count; i++)
            {
                var item = State.Street[i];
                if (item.Resolved || item.Kind == ObjectKind.PortalPod) continue;
                if (item.Kind == ObjectKind.Patrol)
                {
                    if (State.Z >= item.Z - 5f) Fight(i, delta);
                    continue;
                }
                if (item.Z < previous || item.Z > State.Z) continue;
                float x = item.Kind == ObjectKind.Trap ? TrapX(item, State.Clock) : item.X;
                int columns = Columns(Math.Min(VisibleTroops,State.Troops));
                float radius = Math.Max(0,columns-1) * .5f * Spacing(columns,State.X) + .28f;
                bool touched = Math.Abs(x - State.X) <= item.Width + radius;
                if (touched && item.Kind == ObjectKind.Pod) OpenPod(i);
                else
                {
                    item.Resolved = true;
                    if (touched)
                    {
                        item.Activated = true;
                        item.ActivatedAt = State.Clock;
                        int removed = Math.Min(State.Troops, item.Count);
                        State.Troops -= removed;
                        Changed?.Invoke(new Signal(-removed, i, false, item.Kind == ObjectKind.Trap ? "Trampa de Ultrón" : item.Kind == ObjectKind.Car ? "Coche atravesado" : "Escombros"));
                    }
                }
            }
        }

        private void Fight(int source, float delta)
        {
            var enemy = State.Street[source];
            float closing = State.Z - enemy.Z + 5f;
            enemy.X = MoveTowards(enemy.X, State.X, 17f * delta);
            if (closing < 1.6f || Math.Abs(enemy.X - State.X) > .85f) return;
            enemy.Activated = true;
            State.Contact += delta;
            int pairs = Math.Max(0, (int)(State.Contact * 8f) - (int)((State.Contact - delta) * 8f));
            if (pairs == 0) return;
            // Consume a fraction of each group per beat so large crowds resolve in a few seconds.
            int removed = Math.Min(Math.Min(enemy.Count, State.Troops), Math.Max(1, (int)Math.Ceiling(enemy.Count * .11f)));
            if (removed == 0) return;
            State.Troops -= removed;
            enemy.Count -= removed;
            enemy.Resolved = enemy.Count == 0;
            if (enemy.Resolved)
            {
                enemy.Z = State.Z + 1.8f;
                State.Contact = 0;
            }
            Changed?.Invoke(new Signal(-removed, source, false, "Combate"));
            Changed?.Invoke(new Signal(-removed, source, true, ""));
        }

        private void OpenPod(int index)
        {
            var item = State.Street[index];
            item.Resolved = true;
            item.Activated = true;
            item.ActivatedAt = State.Clock;
            State.Recruits.Add(new Joining { Source = index, Count = item.Count });
            Changed?.Invoke(new Signal(0, index, false, "Llegan refuerzos"));
        }

        private void AdvanceRecruits(float delta)
        {
            for (int i = State.Recruits.Count - 1; i >= 0; i--)
            {
                var group = State.Recruits[i];
                group.Age += delta;
                int placed = Clamp((int)(group.Count * (group.Age - .40f) / (JoinDuration - .40f) + .002f), 0, group.Count);
                if (placed > group.Placed)
                {
                    int joined = placed - group.Placed;
                    bool first = group.Placed == 0;
                    State.Troops += joined;
                    group.Placed = placed;
                    if (first) Changed?.Invoke(new Signal(group.Count, group.Source, false, ""));
                }
                if (group.Age >= JoinDuration) State.Recruits.RemoveAt(i);
            }
        }
    }
}
