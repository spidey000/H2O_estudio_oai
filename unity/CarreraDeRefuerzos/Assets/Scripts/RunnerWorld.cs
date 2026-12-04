using System;
using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace H2O.Runner
{
    public sealed class RunnerWorld : IDisposable
    {
        private const float ViewDistance = 116f;
        private const int CrowdLimit = RunnerMission.VisibleTroops;
        private readonly Transform root;
        private readonly Camera camera;
        private readonly RunnerMission mission;
        private readonly Material asphalt, concrete, dark, wall, glass, window, paint, brass, cyan, blue, red, amber, panel, shadow;
        private readonly Shader surface, glow;
        private readonly Mesh box, pipe, ring;
        private readonly List<Mesh> merged = new List<Mesh>();
        private readonly List<Material> materials = new List<Material>();
        private readonly List<Transform> city = new List<Transform>();
        private readonly List<Impact> impacts = new List<Impact>();
        private readonly Dictionary<Material, List<CombineInstance>> building = new Dictionary<Material, List<CombineInstance>>();
        private readonly Prop[] props;
        private readonly Transform[] gates;
        private readonly Actor[] allies, enemies, joining;
        private float viewX;
        public Vector3 AllyMarker { get; private set; }
        public Vector3 EnemyMarker { get; private set; }

        private sealed class Prop
        {
            public Transform Root, LidLeft, LidRight, Arm;
        }

        private sealed class Actor
        {
            public Transform Root, Visual, ArmL, ArmR, LegL, LegR;
            public Quaternion A, B, C, D;
            public Animator Animator;
        }

        private sealed class Impact
        {
            public Transform Root;
            public float Age;
            public Transform[] Pieces;
        }

        public RunnerWorld(Transform parent, Camera camera, RunnerMission mission)
        {
            this.camera = camera;
            this.mission = mission;
            root = Node(parent,"Avenida");
            surface = Resources.Load<Shader>("RunnerSurface");
            glow = Resources.Load<Shader>("RunnerGlow");
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            var cylinder = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            box = cube.GetComponent<MeshFilter>().sharedMesh;
            pipe = cylinder.GetComponent<MeshFilter>().sharedMesh;
            cube.SetActive(false);
            cylinder.SetActive(false);
            Object.Destroy(cube);
            Object.Destroy(cylinder);
            ring = CreateRing();
            asphalt = ColorFor("#2C3544");
            concrete = ColorFor("#6D7080");
            dark = ColorFor("#18212E");
            wall = ColorFor("#504959");
            glass = ColorFor("#232D44");
            window = ColorFor("#CC9068");
            paint = ColorFor("#ADB4BC");
            brass = ColorFor("#CF913F");
            cyan = ColorFor("#67F5FF",.94f);
            blue = ColorFor("#08C9F0",.26f);
            red = ColorFor("#FF5B63",.9f);
            amber = ColorFor("#FFD087",.96f);
            panel = ColorFor("#095375",.73f);
            shadow = ColorFor("#0B0B16",.49f);
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = FromHex("#886D82");
            RenderSettings.fogDensity = .018f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = FromHex("#886D82");
            camera.farClipPlane = 142;

            var office = Resources.Load<GameObject>("RunnerModels/Office");
            var storefront = Resources.Load<GameObject>("RunnerModels/Storefront");
            var wreck = Resources.Load<GameObject>("RunnerModels/Wreck");
            var random = new System.Random(mission.State.Seed);
            for (float z = -18; z < mission.Finish + 65f; z += 18f) BuildBlock(z, random, office, storefront);
            gates = new Transform[mission.Gates.Length];
            for (int i = 0; i < gates.Length; i++) gates[i] = MakeGate(mission.Gates[i].Z);
            MakeExit();
            props = new Prop[mission.State.Street.Count];
            for (int i = 0; i < props.Length; i++) props[i] = MakeProp(mission.State.Street[i], wreck, random);

            // Prefabs supplied by an artist automatically override the study models in Resources.
            var stark = Resources.Load<GameObject>("RunnerModels/IronMan") ?? Resources.Load<GameObject>("RunnerModels/Stark");
            var drone = Resources.Load<GameObject>("RunnerModels/Ultron") ?? Resources.Load<GameObject>("RunnerModels/Drone");
            var alliedArt = GetModelMaterials(false);
            var enemyArt = GetModelMaterials(true);
            SetCharacterSurface(alliedArt,"IronMan");
            SetCharacterSurface(enemyArt,"Ultron");
            allies = MakeActors(stark, alliedArt, CrowdLimit, "Armadura", false);
            joining = MakeActors(stark, alliedArt, 20, "Refuerzo", false);
            enemies = MakeActors(drone, enemyArt, CrowdLimit, "Dron", true);
        }

        private static Color FromHex(string hex)
        {
            ColorUtility.TryParseHtmlString(hex, out var color);
            return color;
        }

        private Material ColorFor(string hex, float? transparency = null)
        {
            var color = FromHex(hex);
            if (transparency.HasValue) color.a = transparency.Value;
            var material = new Material(transparency.HasValue ? glow : surface) { color = color, enableInstancing = true };
            materials.Add(material);
            return material;
        }

        private static Transform Node(Transform parent, string name, Vector3 position = default)
        {
            var child = new GameObject(name).transform;
            child.SetParent(parent,false);
            child.localPosition = position;
            return child;
        }

        private static Transform Shape(Transform parent, Mesh mesh, Material material, Vector3 position, Vector3 size)
        {
            var child = Node(parent,"Pieza",position);
            child.localScale = size;
            child.gameObject.AddComponent<MeshFilter>().sharedMesh = mesh;
            child.gameObject.AddComponent<MeshRenderer>().sharedMaterial = material;
            return child;
        }

        private Mesh CreateRing()
        {
            var vertices = new Vector3[64];
            var triangles = new int[192];
            for (int i = 0; i < 32; i++)
            {
                float angle = Mathf.PI * 2f * i / 32;
                var unit = new Vector3(Mathf.Cos(angle),0f,Mathf.Sin(angle));
                vertices[i * 2] = unit;
                vertices[i * 2 + 1] = unit * .83f;
                int next = (i + 1) % 32 * 2;
                int k = i * 6;
                triangles[k] = i * 2;
                triangles[k + 1] = next;
                triangles[k + 2] = i * 2 + 1;
                triangles[k + 3] = i * 2 + 1;
                triangles[k + 4] = next;
                triangles[k + 5] = next + 1;
            }
            var mesh = new Mesh { name = "Halo", vertices = vertices, triangles = triangles };
            mesh.RecalculateNormals();
            return mesh;
        }

        private void Block(Material material, Vector3 position, Vector3 size, Quaternion rotation = default)
        {
            if (!building.TryGetValue(material,out var batch)) building[material] = batch = new List<CombineInstance>();
            batch.Add(new CombineInstance { mesh = box, transform = Matrix4x4.TRS(position,
                rotation == default ? Quaternion.identity : rotation, size) });
        }

        private void BuildBlock(float z, System.Random random, GameObject office, GameObject storefront)
        {
            var section = Node(root,"Manzana",new Vector3(0,0,z));
            city.Add(section);
            Block(asphalt,new Vector3(0,-.17f,0),new Vector3(13.45f,.34f,18.05f));
            for (int lane = 1; lane < RunnerMission.Lanes; lane++)
            {
                float x = RunnerMission.LaneX(lane) - RunnerMission.LaneWidth / 2f;
                for (int stripe = -7; stripe <= 7; stripe += 3)
                    Block(lane == 3 ? brass : paint,new Vector3(x,.015f,stripe),new Vector3(.075f,.024f,1.43f));
            }
            foreach (int side in new [] { -1, 1 })
            {
                Block(concrete,new Vector3(side*7.35f,-.05f,0),new Vector3(1.7f,.28f,18.05f));
                Block(paint,new Vector3(side*6.53f,.07f,0),new Vector3(.15f,.2f,18.05f));
                for (int block = 0; block < 2; block++)
                {
                    float depth = block == 0 ? -4.7f : 4.7f;
                    float height = 6 + random.Next(17);
                    float x = side * (11.4f + random.Next(4));
                    var size = new Vector3(5.5f,height,5.3f + random.Next(3));
                    Block(block == 0 ? wall : dark,new Vector3(x,height / 2f,depth),size,
                        Quaternion.Euler(0,0,side*(float)random.NextDouble()*4f));
                    float front = x - side * size.x * .50f;
                    for (int story = 1; story < height - 1; story += 2)
                    {
                        Block(concrete,new Vector3(front,story - .57f,depth),new Vector3(.15f,.15f,size.z));
                        for (int windowIndex = -2; windowIndex <= 2; windowIndex++)
                        {
                            if (random.Next(7) == 0) continue;
                            Block(random.Next(8) == 0 ? window : glass,new Vector3(front - side*.09f,story,depth+windowIndex*1.04f),
                                new Vector3(.13f,.64f,.56f));
                        }
                    }
                    for (int j = 0; j < 5; j++)
                    {
                        var position = new Vector3(side*(7.4f+(float)random.NextDouble()*1.8f),.14f,depth + (float)random.NextDouble()*4f-2);
                        Block(j % 2 == 0 ? concrete : dark,position,new Vector3(.5f+(float)random.NextDouble(),.25f,.42f),Quaternion.Euler(15,random.Next(180),25));
                    }
                }
                if (random.Next(3) != 0)
                {
                    var existing = random.Next(2) == 0 ? office : storefront;
                    if (existing != null)
                    {
                        var facade = Model(section,existing,new Vector3(side*10.4f,.12f,0),5,new Vector3(0,side*90f,side*5f));
                        Repaint(facade,wall);
                    }
                }
                Block(dark,new Vector3(side*7.3f,1.6f,1.8f),new Vector3(.13f,3.2f,.15f),Quaternion.Euler(0,0,side*8f));
                Block(window,new Vector3(side*7.05f,3.14f,1.8f),new Vector3(.43f,.16f,.24f));
            }
            foreach (var group in building)
            {
                var mesh = new Mesh { name = "Fachadas" };
                mesh.CombineMeshes(group.Value.ToArray());
                merged.Add(mesh);
                Shape(section,mesh,group.Key,Vector3.zero,Vector3.one);
            }
            building.Clear();
        }

        private Transform MakeGate(float z)
        {
            var gate = Node(root,"Cruce",new Vector3(0,0,z));
            const float edge = RunnerMission.HalfWidth - .06f;
            for (int side = -1; side <= 1; side += 2)
            {
                var width = edge - .2f;
                var portal = Node(gate,"Portal",new Vector3(side * (edge + .17f) / 2f,0,0));
                Shape(portal,box,panel,new Vector3(0,1.32f,0), new Vector3(width,2.52f,.075f));
                for (var railSide = -1; railSide <= 1; railSide += 2)
                {
                    Shape(portal,box,dark,new Vector3(railSide*width/2f,1.08f,0),new Vector3(.23f,2.16f,.7f));
                    Shape(portal,box,cyan,new Vector3(railSide*width/2f,1.26f,-.37f),new Vector3(.055f,1.87f,.035f));
                    Shape(portal,box,brass,new Vector3(railSide*(width/2f-.18f),2.29f,0), new Vector3(.22f,.79f,.7f)).localRotation = Quaternion.Euler(0,0,railSide*47f);
                }
                Shape(portal,box,dark,new Vector3(0,2.59f,0),new Vector3(width-.79f,.21f,.54f));
                Shape(portal,box,cyan,new Vector3(0,2.65f,-.28f),new Vector3(width-.93f,.055f,.03f));
                Shape(portal,box,blue,new Vector3(0,.026f,-.76f),new Vector3(width,.015f,1.46f));
                Shape(portal,box,cyan,new Vector3(0,.032f,0),new Vector3(width,.025f,.17f));
                for (int detail = -2; detail <= 2; detail += 4)
                    Shape(portal,box,blue,new Vector3(detail,.8f,-.08f),new Vector3(.055f,1.55f,.015f));
            }
            return gate;
        }

        private void MakeExit()
        {
            var finish = Node(root,"Extracción",new Vector3(0,0,mission.Finish));
            Shape(finish,box,dark,new Vector3(0,3.5f,0),new Vector3(12,.53f,1.8f));
            Shape(finish,box,brass,new Vector3(0,3.56f,-.92f),new Vector3(11.25f,.09f,.035f));
            foreach (int side in new [] {-1,1})
            {
                Shape(finish,box,glass,new Vector3(side*5.8f,1.79f,0),new Vector3(.64f,3.55f,1.5f));
                Shape(finish,box,cyan,new Vector3(side*5.8f,1.79f,-.76f),new Vector3(.12f,2.89f,.03f));
            }
            for (int i = 0; i < 12; i++)
                Shape(finish,box,i%2==0?paint:dark,new Vector3(i-5.5f,.031f,0),new Vector3(1,.035f,1));
        }

        private Prop MakeProp(StreetObject item, GameObject wreck, System.Random random)
        {
            var prop = new Prop { Root = Node(root,item.Kind.ToString(),new Vector3(item.X,0,item.Z)) };
            if (item.Kind == ObjectKind.Car)
            {
                if (wreck != null) Repaint(Model(prop.Root,wreck,Vector3.zero,3.2f,new Vector3(8,67,-11)),wall);
                else
                {
                    Shape(prop.Root,box,wall,new Vector3(0,.48f,0),new Vector3(2.4f,.75f,1.6f));
                    Shape(prop.Root,box,glass,new Vector3(-.22f,1f,0),new Vector3(1.15f,.48f,1.2f));
                }
                Shape(prop.Root,box,amber,new Vector3(0,.23f,-.98f),new Vector3(1.3f,.14f,.10f));
            }
            if (item.Kind == ObjectKind.Rubble)
            {
                for (int i = 0; i < 9; i++)
                {
                    var piece = Shape(prop.Root,box,i%2==0?concrete:wall,new Vector3((float)random.NextDouble()*1.7f-.85f,.12f+i*.049f,(float)random.NextDouble()*.96f-.48f),new Vector3(.47f,.31f,1.1f));
                    piece.localRotation = Quaternion.Euler(random.Next(25),random.Next(95),random.Next(57));
                }
            }
            if (item.Kind == ObjectKind.Trap)
            {
                Shape(prop.Root,pipe,dark,new Vector3(0,.18f,0),new Vector3(.9f,.2f,.9f));
                Shape(prop.Root,pipe,brass,new Vector3(0,.55f,0),new Vector3(.28f,.42f,.28f));
                var pivot = Node(prop.Root,"Barrera",new Vector3(0,.96f,0));
                prop.Arm = pivot;
                Shape(pivot,box,dark,Vector3.zero,new Vector3(1.9f,.35f,.34f));
                for (int i = -2; i <= 2; i++)
                    Shape(pivot,box,i%2==0?red:amber,new Vector3(i*.33f,.03f,-.192f),new Vector3(.12f,.29f,.07f)).localRotation = Quaternion.Euler(0,0,24);
                Shape(prop.Root,ring,red,new Vector3(0,.037f,0),new Vector3(1.04f,1,1.04f));
            }
            if (item.Kind == ObjectKind.Pod || item.Kind == ObjectKind.PortalPod)
            {
                Shape(prop.Root,box,dark,new Vector3(0,.36f,0),new Vector3(1.67f,.66f,1.33f));
                Shape(prop.Root,box,brass,new Vector3(0,.12f,0),new Vector3(1.51f,.20f,1.48f));
                Shape(prop.Root,box,cyan,new Vector3(0,.57f,0),new Vector3(1.38f,.06f,1.18f));
                prop.LidLeft = Node(prop.Root,"Compuerta I",new Vector3(-.81f,.72f,0));
                prop.LidRight = Node(prop.Root,"Compuerta D",new Vector3(.81f,.72f,0));
                Shape(prop.LidLeft,box,glass,new Vector3(.40f,0,0),new Vector3(.81f,.22f,1.37f));
                Shape(prop.LidRight,box,glass,new Vector3(-.40f,0,0),new Vector3(.81f,.22f,1.37f));
                Shape(prop.LidLeft,box,cyan,new Vector3(.38f,.12f,.35f),new Vector3(.49f,.035f,.09f));
                Shape(prop.LidRight,box,cyan,new Vector3(-.38f,.12f,.35f),new Vector3(.49f,.035f,.09f));
            }
            return prop;
        }

        private Dictionary<string,Material> GetModelMaterials(bool hostile)
        {
            return new Dictionary<string, Material> {
                { "plate", ColorFor(hostile ? "#929BAA" : "#BB263D") },
                { "joint", dark },
                { "crown", ColorFor(hostile ? "#A4B3C4" : "#C93645") },
                { "trim", hostile ? glass : brass },
                { "reactor", hostile ? red : cyan },
                { "accent", ColorFor(hostile ? "#4E566F" : "#951626") },
                { "visor", hostile ? red : cyan }
            };
        }

        private void SetCharacterSurface(Dictionary<string,Material> paint, string name)
        {
            var atlas = Resources.Load<Texture2D>($"RunnerModels/{name}Albedo");
            if (atlas == null) return;
            var material = new Material(surface) { color = Color.white, mainTexture = atlas };
            atlas.wrapMode = TextureWrapMode.Clamp;
            paint[name.ToLowerInvariant()+"surface"] = material;
            materials.Add(material);
        }

        private static Transform Model(Transform parent, GameObject model, Vector3 position, float height, Vector3 rotation)
        {
            var container = Node(parent,model.name,position);
            var instance = Object.Instantiate(model,container).transform;
            instance.localRotation = Quaternion.Euler(rotation);
            var renderers = instance.GetComponentsInChildren<Renderer>(true);
            if (renderers.Length == 0) return container;
            var bounds = renderers[0].bounds;
            foreach (var renderer in renderers) bounds.Encapsulate(renderer.bounds);
            float scale = height / Mathf.Max(.05f,rotation == Vector3.zero ? bounds.size.y : bounds.size.magnitude);
            var offset = new Vector3(bounds.center.x,bounds.min.y,bounds.center.z) - container.position;
            instance.localScale *= scale;
            instance.localPosition -= parent.InverseTransformVector(offset) * scale;
            return container;
        }

        private static void Repaint(Transform model, Material color)
        {
            foreach (var renderer in model.GetComponentsInChildren<Renderer>(true))
            {
                var slots = renderer.sharedMaterials;
                for (int i = 0; i < slots.Length; i++) slots[i] = color;
                renderer.sharedMaterials = slots;
            }
        }

        private Actor[] MakeActors(GameObject prefab, Dictionary<string,Material> paint, int count, string label, bool hostile)
        {
            var actors = new Actor[count];
            for (int i = 0; i < actors.Length; i++)
            {
                var actor = new Actor { Root = Node(root,label) };
                actors[i] = actor;
                actor.Visual = Node(actor.Root,"Silueta");
                if (prefab != null)
                {
                    var model = Model(actor.Visual,prefab,Vector3.zero,hostile ? 1.57f : 1.64f,Vector3.zero);
                    foreach (var renderer in model.GetComponentsInChildren<Renderer>(true))
                    {
                        var slots = renderer.sharedMaterials;
                        if (renderer is SkinnedMeshRenderer && paint.TryGetValue(prefab.name.ToLowerInvariant()+"surface",out var textured))
                        {
                            for (int m = 0; m < slots.Length; m++) slots[m] = textured;
                            renderer.sharedMaterials = slots;
                            continue;
                        }
                        for (int m = 0; m < slots.Length; m++)
                            if (slots[m] != null && paint.TryGetValue(slots[m].name.ToLowerInvariant(),out var color)) slots[m] = color;
                        renderer.sharedMaterials = slots;
                    }
                    foreach (var limb in model.GetComponentsInChildren<Transform>(true))
                    {
                        if (limb.name == "ArmL") { actor.ArmL = limb; actor.A = limb.localRotation; }
                        else if (limb.name == "ArmR") { actor.ArmR = limb; actor.B = limb.localRotation; }
                        else if (limb.name == "LegL") { actor.LegL = limb; actor.C = limb.localRotation; }
                        else if (limb.name == "LegR") { actor.LegR = limb; actor.D = limb.localRotation; }
                    }
                    actor.Animator = model.GetComponentInChildren<Animator>();
                    if (actor.Animator != null) actor.Animator.applyRootMotion = false;
                }
                else
                {
                    Shape(actor.Visual,box,paint["plate"],new Vector3(0,.75f,0),new Vector3(.7f,1.2f,.45f));
                    Shape(actor.Visual,box,paint["trim"],new Vector3(0,1.51f,0),new Vector3(.4f,.36f,.42f));
                }
                Shape(actor.Root,pipe,shadow,new Vector3(0,.012f,0),new Vector3(.64f,.009f,.73f));
                actor.Root.gameObject.SetActive(false);
            }
            return actors;
        }

        public static Vector3 Slot(int index, int count, float x, float z, bool enemy)
        {
            int columns = RunnerMission.Columns(count);
            int row = index / columns;
            int inRow = Mathf.Min(count - row * columns,columns);
            float column = index % columns - (inRow-1) * .5f;
            float spread = RunnerMission.Spacing(columns,x);
            return new Vector3(x + column * spread,0,z + (enemy ? 1 : -1) * row * .68f);
        }

        private static void Pose(Actor actor, Vector3 position, float time, bool hostile, bool moving)
        {
            if (!actor.Root.gameObject.activeSelf) actor.Root.gameObject.SetActive(true);
            actor.Root.position = position;
            actor.Root.localRotation = Quaternion.Euler(0,hostile ? 180 : 0,0);
            float step = moving ? Mathf.Sin(time*14f) * 28f : 0;
            actor.Visual.localPosition = new Vector3(0,Mathf.Abs(step)*.0025f,0);
            actor.Visual.localRotation = Quaternion.Euler(moving ? 9f : 0f,0,step*.08f);
            var strideAxis = actor.Visual.right;
            Swing(actor.ArmL,actor.A,strideAxis,step*.85f);
            Swing(actor.ArmR,actor.B,strideAxis,-step*.85f);
            Swing(actor.LegL,actor.C,strideAxis,-step);
            Swing(actor.LegR,actor.D,strideAxis,step);
            if (actor.Animator != null) actor.Animator.speed = moving ? 1f : 0f;
        }

        private static void Swing(Transform limb, Quaternion rest, Vector3 axis, float angle)
        {
            if (limb != null) limb.localRotation = Quaternion.AngleAxis(angle,limb.parent.InverseTransformDirection(axis)) * rest;
        }

        private static void Crowd(Actor[] actors, int total, float x, float z, float time, bool enemy, bool moving)
        {
            int visible = Mathf.Min(actors.Length,total);
            for (int i = 0; i < visible; i++) Pose(actors[i],Slot(i,visible,x,z,enemy),time+i*.072f,enemy,moving);
            for (int i = visible; i < actors.Length; i++)
                if (actors[i].Root.gameObject.activeSelf) actors[i].Root.gameObject.SetActive(false);
        }

        private void AnimateRecruits(MissionState state)
        {
            int visible = 0;
            foreach (var group in state.Recruits)
            {
                var pod = state.Street[group.Source];
                if (group.Age < .16f) continue;
                for (int i = group.Placed; i < group.Count && visible < joining.Length; i++)
                {
                    float arrives = .40f + (i + 1f) / group.Count * (RunnerMission.JoinDuration - .40f);
                    float starts = Mathf.Max(.16f,arrives-.70f);
                    if (group.Age < starts) continue;
                    var spawn = new Vector3(pod.X + (i%3-1)*.34f,.3f,pod.Z+(i%2)*.29f);
                    var slot = Slot((state.Troops+i-group.Placed)%CrowdLimit,Mathf.Min(CrowdLimit,state.Troops+group.Count-group.Placed),state.X,state.Z,false);
                    float t = Mathf.SmoothStep(0,1,(group.Age-starts)/(arrives-starts));
                    var position = Vector3.Lerp(spawn,slot,t);
                    position.y += Mathf.Sin(t*Mathf.PI)*.34f;
                    Pose(joining[visible++],position,state.Clock+i*.12f,false,true);
                }
            }
            for (int i = visible; i < joining.Length; i++)
                if (joining[i].Root.gameObject.activeSelf) joining[i].Root.gameObject.SetActive(false);
        }

        private void DisplayProps(MissionState state)
        {
            for (int i = 0; i < props.Length; i++)
            {
                var item = state.Street[i];
                var prop = props[i];
                if (item.Kind == ObjectKind.Patrol) continue;
                float gap = item.Z-state.Z;
                bool visible = gap > -19f && gap < ViewDistance && (item.Kind != ObjectKind.PortalPod || item.Activated);
                if (prop.Root.gameObject.activeSelf != visible) prop.Root.gameObject.SetActive(visible);
                if (!visible) continue;
                float x = item.Kind == ObjectKind.Trap ? RunnerMission.TrapX(item,state.Clock) : item.X;
                prop.Root.position = new Vector3(x,0,item.Z);
                if (prop.Arm != null) prop.Arm.localRotation = Quaternion.Euler(0,state.Clock*137f,0);
                if (prop.LidLeft != null && item.Activated)
                {
                    float angle = Mathf.SmoothStep(0,106,Mathf.Clamp01((state.Clock-item.ActivatedAt)/.39f));
                    prop.LidLeft.localRotation = Quaternion.Euler(0,0,angle);
                    prop.LidRight.localRotation = Quaternion.Euler(0,0,-angle);
                }
            }
        }

        public Vector3 PositionFor(Signal signal)
        {
            var state = mission.State;
            if (signal.Enemy && signal.Source >= 0)
            {
                var patrol = state.Street[signal.Source];
                return new Vector3(patrol.X,1.85f,mission.PatrolZ(patrol));
            }
            return new Vector3(state.X,1.85f,state.Z);
        }

        public void AddImpact(Signal signal)
        {
            if (signal.Amount == 0) return;
            var point = PositionFor(signal);
            point.y = .07f;
            var effect = new Impact { Root = Node(root,"Impacto",point), Pieces = new Transform[7] };
            var material = signal.Amount > 0 ? cyan : red;
            Shape(effect.Root,ring,material,Vector3.zero,Vector3.one);
            for (int i = 0; i < effect.Pieces.Length; i++)
                effect.Pieces[i] = Shape(effect.Root,box,material,Vector3.zero,new Vector3(.09f,.29f,.09f));
            impacts.Add(effect);
        }

        public void Draw(float delta)
        {
            var state = mission.State;
            viewX = Mathf.Lerp(viewX,state.X,Mathf.Min(delta*3f,1));
            camera.transform.position = new Vector3(viewX*.105f,13.3f,state.Z-12.6f);
            camera.transform.LookAt(new Vector3(viewX*.06f,.3f,state.Z+8f));
            camera.fieldOfView = Mathf.Clamp(Mathf.Max(48,2*Mathf.Atan(.38f/Mathf.Max(.24f,camera.aspect))*Mathf.Rad2Deg),48,99);
            foreach (var block in city)
            {
                float gap = block.position.z - state.Z;
                bool visible = gap > -29 && gap < ViewDistance;
                if (block.gameObject.activeSelf != visible) block.gameObject.SetActive(visible);
            }
            for (int i = 0; i < gates.Length; i++)
            {
                float gap = mission.Gates[i].Z - state.Z;
                bool visible = gap > -19f && gap < ViewDistance;
                if (gates[i].gameObject.activeSelf != visible) gates[i].gameObject.SetActive(visible);
            }
            DisplayProps(state);
            bool moving = state.Phase == Phase.Running || state.Phase == Phase.Crossing;
            Crowd(allies,state.Troops,state.X,state.Z,state.Clock,false,moving);
            AllyMarker = new Vector3(state.X,2.2f,state.Z);
            int index = mission.PatrolIndex;
            var enemy = index < 0 ? null : state.Street[index];
            bool showEnemy = enemy != null && !enemy.Resolved;
            var enemyZ = showEnemy ? mission.PatrolZ(enemy) : 0;
            Crowd(enemies,showEnemy ? enemy.Count : 0,enemy?.X ?? 0,enemyZ,state.Clock,true,moving && showEnemy && state.Z > enemy.Z-11f);
            EnemyMarker = new Vector3(enemy?.X ?? 0,2.4f,enemyZ);
            AnimateRecruits(state);
            for (int i = impacts.Count - 1; i >= 0; i--)
            {
                var impact = impacts[i];
                impact.Age += delta * 2.4f;
                if (impact.Age > 1f)
                {
                    Object.Destroy(impact.Root.gameObject);
                    impacts.RemoveAt(i);
                    continue;
                }
                impact.Root.localScale = Vector3.one*(.72f+impact.Age*1.34f);
                for (int j = 0; j < impact.Pieces.Length; j++)
                {
                    float angle = j * Mathf.PI * 2 / impact.Pieces.Length;
                    float distance = .3f + impact.Age*.7f;
                    impact.Pieces[j].localPosition = new Vector3(Mathf.Cos(angle)*distance,Mathf.Sin(impact.Age*Mathf.PI)*.43f,Mathf.Sin(angle)*distance);
                }
            }
        }

        public void Dispose()
        {
            root.gameObject.SetActive(false);
            Object.Destroy(root.gameObject);
            foreach (var material in materials) Object.Destroy(material);
            foreach (var mesh in merged) Object.Destroy(mesh);
            Object.Destroy(ring);
        }
    }
}
