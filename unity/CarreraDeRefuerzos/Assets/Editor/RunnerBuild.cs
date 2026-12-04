using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine.SceneManagement;

namespace H2O.Runner.Editor
{
    public static class RunnerBuild
    {
        private const string ScenePath = "Assets/Scenes/Carrera.unity";
        private const string ResourcesPath = "Assets/Resources/RunnerModels/";
        private const string LocalPreviewPath = "Assets/RunnerLocalPreview/";

        [MenuItem("H2O/Abrir escena de Carrera de refuerzos")]
        public static void Open()
        {
            EnsureScene();
            EditorSceneManager.OpenScene(ScenePath);
        }

        [MenuItem("H2O/Exportar juego web")]
        public static void Web() => BuildWeb(false);

        [MenuItem("H2O/Exportar juego web de prueba local")]
        public static void LocalWeb() => BuildWeb(true);

        private static void BuildWeb(bool local)
        {
            EnsureScene();
            var target = Environment.GetEnvironmentVariable("H2O_UNITY_WEB_OUTPUT");
            if (string.IsNullOrWhiteSpace(target)) target = local ? "BuildWebLocal" : "BuildWeb";
            target = Path.GetFullPath(target);
            PlayerSettings.companyName = "H2O Estudio";
            PlayerSettings.productName = "Carrera de refuerzos";
            PlayerSettings.bundleVersion = "0.1.0";
            PlayerSettings.defaultScreenWidth = 390;
            PlayerSettings.defaultScreenHeight = 730;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.WebGL,false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.WebGL,new [] { UnityEngine.Rendering.GraphicsDeviceType.OpenGLES3 });
            PlayerSettings.WebGL.template = "PROJECT:H2O";
            PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip;
            PlayerSettings.WebGL.decompressionFallback = true;
            var manifest = Path.Combine(target,"runner-release.json");
            if (File.Exists(manifest)) File.Delete(manifest);
            var moved = new List<string>();
            try
            {
                if (!local) SetAsideLocalModels(moved);
                var result = BuildPipeline.BuildPlayer(new BuildPlayerOptions {
                    scenes = new [] { ScenePath }, target = BuildTarget.WebGL, locationPathName = target, options = BuildOptions.None
                });
                if (result.summary.result != BuildResult.Succeeded)
                    throw new BuildFailedException($"Error al exportar Unity WebGL ({result.summary.result}).");
                File.WriteAllText(manifest, local ? "{\"target\":\"local\"}" : "{\"target\":\"public\"}");
            }
            finally
            {
                foreach (var file in moved)
                    MoveAsset(LocalPreviewPath + file,ResourcesPath + file);
            }
        }

        private static void SetAsideLocalModels(List<string> moved)
        {
            foreach (var file in new [] { "Ultron.fbx", "UltronAlbedo.png" })
            {
                if (!File.Exists(ResourcesPath + file)) continue;
                if (!AssetDatabase.IsValidFolder(LocalPreviewPath.TrimEnd('/')))
                    AssetDatabase.CreateFolder("Assets", "RunnerLocalPreview");
                MoveAsset(ResourcesPath + file,LocalPreviewPath + file);
                moved.Add(file);
            }
        }

        private static void MoveAsset(string source, string destination)
        {
            string error = AssetDatabase.MoveAsset(source,destination);
            if (!string.IsNullOrEmpty(error)) throw new BuildFailedException(error);
        }

        private static void EnsureScene()
        {
            if (File.Exists(ScenePath)) return;
            Directory.CreateDirectory("Assets/Scenes");
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            if (!EditorSceneManager.SaveScene(scene,ScenePath)) throw new BuildFailedException("No se pudo crear la escena de carrera.");
            EditorSceneManager.CloseScene(scene,true);
        }
    }
}
