using System;
using System.Collections.Generic;
using System.Globalization;
using System.Runtime.InteropServices;
using UnityEngine;

namespace H2O.Runner
{
    public sealed class RunnerGame : MonoBehaviour
    {
        private const string SaveKey = "h2o-carrera-unity-v1";
        private const int DefaultLevel = 1;
        private RunnerMission mission;
        private RunnerWorld world;
        private Camera view;
        private bool suspended, awaitingResume;
        private int keyboard, selectedTable, selectedLevel = DefaultLevel;
        private float refresh, saveElapsed, announcementTime;
        private string announcement = "";
        private readonly List<Floating> floating = new List<Floating>();
        private readonly Display display = new Display();
#if !UNITY_WEBGL || UNITY_EDITOR
        private float pointerStart, targetStart;
        private GUIStyle card, large;
#endif

        private sealed class Floating
        {
            public Vector3 Position;
            public float Age;
            public int Amount;
            public bool Enemy;
            public int Source;
        }

        [Serializable] public sealed class Projection { public float x, y; public bool visible; }
        [Serializable] public sealed class Figure { public int value; public Projection at; }
        [Serializable] public sealed class Delta { public int amount; public float age; public Projection at; }
        [Serializable] public sealed class Display
        {
            public string phase, equation, message;
            public int count, total, answered, correct, selectedTable, selectedLevel, left, right, incoming;
            public bool resume;
            public float progress, steer;
            public Projection leftAt, rightAt, enemyAt, allyAt;
            public int enemy, allies;
            public Delta[] changes;
            public Figure[] previews;
        }

#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] private static extern void H2ORunnerDraw(string json);
#endif
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        private static void Launch()
        {
            var game = new GameObject("H2ORunner");
            game.AddComponent<RunnerGame>();
        }

        private void Awake()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            WebGLInput.captureAllKeyboardInput = false;
#endif
            Application.targetFrameRate = 60;
            var eye = new GameObject("Cámara elevada");
            eye.transform.SetParent(transform,false);
            view = eye.AddComponent<Camera>();
            int table = ReadTable(Application.absoluteURL);
            var saved = ReadSaved();
            awaitingResume = saved != null;
            SetMission(saved?.Table ?? table, saved?.Level ?? DefaultLevel, saved);
        }

        private static int ReadTable(string address)
        {
            if (!Uri.TryCreate(address,UriKind.Absolute,out var uri)) return 0;
            foreach (var field in uri.Query.TrimStart('?').Split('&'))
                if (field.StartsWith("tabla=", StringComparison.Ordinal) && int.TryParse(field.Substring(6),out int value)) return Mathf.Clamp(value,0,10);
            return 0;
        }

        private static MissionState ReadSaved()
        {
            try
            {
                var saved = JsonUtility.FromJson<MissionState>(PlayerPrefs.GetString(SaveKey,""));
                if (saved != null && saved.Version == 1 && saved.Street?.Count > 0 && saved.Recruits != null &&
                    (saved.Phase == Phase.Running || saved.Phase == Phase.Question || saved.Phase == Phase.Crossing) &&
                    saved.Level >= 1 && saved.Level <= 3 && saved.Table >= 0 && saved.Table <= 10 && saved.NextGate >= 0 &&
                    saved.NextGate <= (saved.Level == 3 ? 5 : 4) && (saved.Phase != Phase.Crossing || saved.NextGate < (saved.Level == 3 ? 5 : 4))) return saved;
            }
            catch (Exception exception) when (exception is ArgumentException || exception is InvalidOperationException)
            {
                Debug.LogWarning("La ronda local no se pudo recuperar.");
            }
            return null;
        }

        private void SetMission(int table, int level, MissionState saved = null)
        {
            world?.Dispose();
            mission = new RunnerMission(Environment.TickCount,table,level,saved);
            mission.Changed += OnSignal;
            world = new RunnerWorld(transform,view,mission);
            floating.Clear();
            announcement = "";
            announcementTime = 0;
            selectedTable = table;
            selectedLevel = level;
            keyboard = 0;
            refresh = 0;
        }

        private void Save()
        {
            var phase = mission.State.Phase;
            if (phase == Phase.Ready) return;
            if (phase == Phase.Won || phase == Phase.Lost) PlayerPrefs.DeleteKey(SaveKey);
            else PlayerPrefs.SetString(SaveKey,JsonUtility.ToJson(mission.State));
            PlayerPrefs.Save();
            saveElapsed = 0;
        }

        // Web template sends messages to these methods on the single H2ORunner object.
        public void NewMission(string selection)
        {
            var settings = selection.Split(',');
            if (settings.Length != 2 || !int.TryParse(settings[0],out int table) || !int.TryParse(settings[1],out int level)) return;
            awaitingResume = false;
            SetMission(Mathf.Clamp(table,0,10),Mathf.Clamp(level,1,3));
            mission.Start();
            Save();
        }

        public void ResumeMission() { awaitingResume = false; refresh = 0; }
        public void ChoosePortal(string side) { if (!suspended && !awaitingResume && int.TryParse(side,out int value)) mission.Choose(value); }
        public void SteerTo(string normalized)
        {
            if (!suspended && !awaitingResume && float.TryParse(normalized,NumberStyles.Float,CultureInfo.InvariantCulture,out float value) && float.IsFinite(value))
                mission.Steer(value * RunnerMission.MaxX);
        }
        public void SteerKeys(string value) { if (int.TryParse(value,out int direction)) keyboard = Mathf.Clamp(direction,-1,1); }
        public void Background(string value)
        {
            suspended = value == "1";
            if (suspended && !awaitingResume) Save();
            keyboard = 0;
        }
        public void Flush() { if (!awaitingResume) Save(); }

        private void OnApplicationPause(bool paused) { if (mission != null) Background(paused ? "1" : "0"); }

        private void OnSignal(Signal signal)
        {
            if (signal.Message.Length > 0)
            {
                announcement = signal.Message;
                announcementTime = 1.8f;
            }
            if (signal.Amount == 0) return;
            for (int i = floating.Count - 1; i >= 0; i--)
            {
                var badge = floating[i];
                if (badge.Source != signal.Source || badge.Enemy != signal.Enemy || badge.Age > .28f) continue;
                badge.Amount += signal.Amount;
                return;
            }
            world.AddImpact(signal);
            floating.Add(new Floating { Amount = signal.Amount, Position = world.PositionFor(signal), Enemy = signal.Enemy, Source = signal.Source });
        }

        private void Update()
        {
            float delta = Mathf.Min(.06f,Time.unscaledDeltaTime);
            var state = mission.State;
#if !UNITY_WEBGL || UNITY_EDITOR
            if (!awaitingResume && !suspended) ReadNativeInput(state);
#endif
            var before = state.Phase;
            if (!awaitingResume && !suspended)
            {
                if (keyboard != 0) mission.Steer(state.Target + keyboard * 13f * delta);
                mission.Update(delta);
                if (before != state.Phase || ((state.Phase == Phase.Running || state.Phase == Phase.Crossing) && (saveElapsed += delta) >= 1f)) Save();
                if (announcementTime > 0 && (announcementTime -= delta) <= 0) announcement = "";
                for (int i = floating.Count-1; i >= 0; i--)
                    if ((floating[i].Age += delta) >= 1.13f) floating.RemoveAt(i);
            }
            world.Draw(suspended ? 0f : delta);
            if ((refresh -= delta) <= 0)
            {
                refresh = 1f/24f;
                FillDisplay();
#if UNITY_WEBGL && !UNITY_EDITOR
                H2ORunnerDraw(JsonUtility.ToJson(display));
#endif
            }
        }

        private Projection Project(Vector3 point)
        {
            var p = view.WorldToViewportPoint(point);
            return new Projection { x = p.x, y = 1f - p.y, visible = p.z > .1f && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1 };
        }

        private void FillDisplay()
        {
            var state = mission.State;
            var gate = mission.Gates[Mathf.Clamp(state.NextGate,0,mission.Gates.Length-1)];
            display.phase = awaitingResume ? "Ready" : state.Phase.ToString();
            display.equation = $"{gate.Table} × {gate.Factor} = ?";
            display.resume = awaitingResume;
            display.selectedTable = selectedTable;
            display.selectedLevel = selectedLevel;
            display.count = Math.Min(state.NextGate+1,mission.Gates.Length);
            display.total = mission.Gates.Length;
            display.answered = state.Answered;
            display.correct = state.Correct;
            display.progress = Mathf.Clamp01(state.Z / mission.Finish);
            display.steer = state.Target / RunnerMission.MaxX;
            display.allies = state.Troops;
            display.incoming = mission.Incoming;
            display.enemy = mission.PatrolIndex >= 0 ? state.Street[mission.PatrolIndex].Count : 0;
            display.allyAt = Project(world.AllyMarker);
            display.enemyAt = Project(world.EnemyMarker);
            display.left = gate.Left;
            display.right = gate.Right;
            display.leftAt = Project(new Vector3(-3.2f,1.45f,gate.Z-.4f));
            display.rightAt = Project(new Vector3(3.2f,1.45f,gate.Z-.4f));
            var figures = new List<Figure>(6);
            for (int i = state.NextGate; i < mission.Gates.Length; i++)
            {
                var future = mission.Gates[i];
                if (future.Z-state.Z > 74f) break;
                if (i == state.NextGate && (state.Phase == Phase.Question || state.Phase == Phase.Crossing)) continue;
                var left = Project(new Vector3(-3.2f,1.45f,future.Z-.4f));
                var right = Project(new Vector3(3.2f,1.45f,future.Z-.4f));
                if (left.visible) figures.Add(new Figure { value = future.Left, at = left });
                if (right.visible) figures.Add(new Figure { value = future.Right, at = right });
            }
            display.previews = figures.ToArray();
            display.message = announcement;
            var changes = new List<Delta>(floating.Count);
            foreach (var number in floating)
            {
                var point = number.Position + new Vector3(number.Enemy ? -1.32f : 1.32f,number.Age*.93f,0);
                changes.Add(new Delta { amount = number.Amount, age = number.Age, at = Project(point) });
            }
            display.changes = changes.ToArray();
        }

#if !UNITY_WEBGL || UNITY_EDITOR
        private void ReadNativeInput(MissionState state)
        {
            keyboard = (Input.GetKey(KeyCode.RightArrow) || Input.GetKey(KeyCode.D) ? 1 : 0) - (Input.GetKey(KeyCode.LeftArrow) || Input.GetKey(KeyCode.A) ? 1 : 0);
            if (Input.GetMouseButtonDown(0))
            {
                pointerStart = Input.mousePosition.x;
                targetStart = state.Target;
            }
            if (Input.GetMouseButton(0)) mission.Steer(targetStart + (Input.mousePosition.x - pointerStart) / Screen.width * 2.45f * RunnerMission.MaxX);
            if (Input.GetKeyDown(KeyCode.Return) && state.Phase == Phase.Question) mission.Choose(state.X < 0 ? 0 : 1);
        }

        private Rect At(Projection p,int width,int height) => new Rect(p.x*Screen.width-width/2f,p.y*Screen.height-height/2f,width,height);
        private void OnGUI()
        {
            if (display.phase == null) return;
            if (card == null)
            {
                card = new GUIStyle(GUI.skin.box) { fontSize = 17, alignment = TextAnchor.MiddleCenter, fontStyle = FontStyle.Bold };
                large = new GUIStyle(GUI.skin.button) { fontSize = 25, alignment = TextAnchor.MiddleCenter, fontStyle = FontStyle.Bold };
            }
            var state = mission.State;
            if (display.phase == "Ready" || state.Phase == Phase.Won || state.Phase == Phase.Lost)
            {
                GUILayout.BeginArea(new Rect(Screen.width/2f-145,Screen.height/2f-92,290,184),GUI.skin.box);
                GUILayout.Label(state.Phase == Phase.Won ? "¡Misión cumplida!" : state.Phase == Phase.Lost ? "Escuadrón replegado" : "Carrera de refuerzos",card);
                GUILayout.Label("Desliza o mantén pulsadas las flechas.",card);
                if (awaitingResume && GUILayout.Button("Continuar misión",GUILayout.Height(46))) ResumeMission();
                if (GUILayout.Button("Nueva misión",GUILayout.Height(46))) NewMission($"{selectedTable},{selectedLevel}");
                GUILayout.EndArea();
                return;
            }
            GUILayout.Label($"Cruce {display.count} de {display.total}",card);
            if (display.allyAt.visible) GUI.Box(At(display.allyAt,72,29),state.Troops.ToString(),card);
            if (display.enemy > 0 && display.enemyAt.visible) GUI.Box(At(display.enemyAt,72,29),display.enemy.ToString(),card);
            foreach (var item in display.previews) GUI.Box(At(item.at,58,33),item.value.ToString(),card);
            foreach (var item in display.changes)
                if (item.at.visible) GUI.Box(At(item.at,64,37),$"{item.amount:+0;-0}",card);
            if (state.Phase == Phase.Question)
            {
                GUI.Box(new Rect(Screen.width*.5f-100,56,200,52),display.equation,card);
                if (GUI.Button(At(display.leftAt,100,54),display.left.ToString(),large)) mission.Choose(0);
                if (GUI.Button(At(display.rightAt,100,54),display.right.ToString(),large)) mission.Choose(1);
            }
            if (announcement.Length > 0) GUI.Box(new Rect(Screen.width*.5f-135,Screen.height-50,270,38),announcement,card);
        }
#endif

        private void OnDestroy() { world?.Dispose(); }
    }
}
