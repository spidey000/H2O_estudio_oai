using System.Text.Json;
using H2O.Runner;

const float step = 1f / 60;
void Check(bool ok, string message) { if (!ok) throw new InvalidOperationException(message); }
void Reach(RunnerMission game, Func<bool> reached)
{
    for (int i = 0; i < 5_000 && !reached(); i++) game.Update(step);
    Check(reached(),$"{game.State.Seed}: {game.State.Phase} en {game.State.Z}");
}

Check(RunnerMission.Lanes == 6,"Seis carriles");
var move = new RunnerMission(123,6,1);
move.Start();
const float inBetween = .817f;
move.Steer(inBetween);
Reach(move,()=>move.State.X == inBetween);
move.Steer(100);
Reach(move,()=>move.State.X == RunnerMission.MaxX);
var car = move.State.Street.First(item=>item.Kind==ObjectKind.Car);
move.Steer(car.X);
Reach(move,()=>car.Resolved);
Check(car.Activated && move.State.Troops == 12-car.Count,"Choque continuo con un coche");
var pod = move.State.Street.First(item=>item.Kind==ObjectKind.Pod);
move.Steer(pod.X);
Reach(move,()=>pod.Activated);
Check(move.Incoming == pod.Count && move.State.Troops == 12-car.Count,"Compuerta antes de incorporar las armaduras");
Reach(move,()=>move.Incoming < pod.Count);
Check(move.State.Troops > 12-car.Count,"Incorporación progresiva al escuadrón");
Reach(move,()=>move.State.Phase == Phase.Question);
var z = move.State.Z;
move.Steer(-1.891f);
for (int i = 0; i < 100; i++) move.Update(step);
Check(move.State.Z == z && move.State.X == -1.891f,"Pausa longitudinal con control lateral continuo");
var gate = move.Gates[0];
move.Choose(gate.Left == gate.Product ? 1 : 0);
move.Choose(gate.Left == gate.Product ? 0 : 1);
Reach(move,()=>move.State.Answered == 1);
Check(move.State.Correct == 0 && !move.State.Street.Any(item=>item.Kind==ObjectKind.PortalPod && item.Activated),"Un error solo consume un cruce y no activa pods");

int complete = 0;
int battle = 0;
int progress = 0;
var json = new JsonSerializerOptions { IncludeFields = true };
for (int seed = 0; seed < 80; seed++)
for (int level = 1; level <= 3; level++)
for (int table = 0; table <= 10; table++)
{
    var game = new RunnerMission(seed,table,level);
    var operations = new HashSet<(int,int)>();
    foreach(var item in game.Gates)
    {
        Check(operations.Add((item.Table,item.Factor)),"Pregunta repetida");
        Check(item.Factor is >= 1 and <= 10 && (table==0 || item.Table==table),"Factores válidos");
        Check(item.Left != item.Right && (item.Left==item.Product || item.Right==item.Product),"Un solo portal correcto");
    }
    game.Start();
    int lastTroops = game.State.Troops;
    int lastEnemy = 0;
    bool saved = false;
    for (int i = 0; i < 5_000 && game.State.Phase is not (Phase.Won or Phase.Lost); i++)
    {
        var state = game.State;
        if (state.Phase == Phase.Question)
        {
            var operation = game.Gates[state.NextGate];
            game.Choose(operation.Left==operation.Product ? 0 : 1);
            if (!saved)
            {
                var round = JsonSerializer.Deserialize<MissionState>(JsonSerializer.Serialize(state,json),json);
                game = new RunnerMission(-1,0,1,round);
                Check(game.State.Phase == Phase.Crossing && game.State.Side == state.Side && game.Gates[0].Product == operation.Product,"Reanudación en pleno portal");
                saved = true;
            }
        }
        else if (state.Phase == Phase.Running)
        {
            var next = state.Street.FirstOrDefault(item=>!item.Resolved && item.Z>state.Z && item.Kind is not (ObjectKind.Patrol or ObjectKind.PortalPod));
            game.Steer(next?.Kind == ObjectKind.Pod ? next.X : next?.X>0 ? -4.92f : 4.92f);
        }
        float before = state.Z;
        game.Update(step);
        Check(game.State.Z >= before,"Movimiento hacia delante");
        if (game.PatrolIndex >= 0)
        {
            int drones = game.State.Street[game.PatrolIndex].Count;
            if (drones < lastEnemy && game.State.Troops < lastTroops) battle++;
            lastEnemy = drones;
        }
        lastTroops = game.State.Troops;
    }
    Check(game.State.Phase is Phase.Won or Phase.Lost,"La misión tiene un desenlace");
    Check(game.State.Correct == game.State.Answered,"El portal correcto registra un único acierto");
    if (game.State.Phase == Phase.Won) complete++;
    progress += game.State.Answered;
}
Check(complete > 2_500 && battle > 2_000,"Equilibrio de las batallas con portales y pods acertados");
Console.WriteLine($"2.640 misiones: {complete} llegadas, {progress} cruces correctos, {battle} pulsos de combate. Colisiones, incorporaciones, pausa y reanudación verificadas.");
