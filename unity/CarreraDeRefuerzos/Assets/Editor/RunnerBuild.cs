using System;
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

        [MenuItem("H2O/Abrir escena de Carrera de refuerzos")]
        public static void Open()
        {
            EnsureScene();
            EditorSceneManager.OpenScene(ScenePath);
        }

        [MenuItem("H2O/Exportar juego web")]
        public static void Web()
        {
            EnsureScene();
            var target = Environment.GetEnvironmentVariable("H2O_UNITY_WEB_OUTPUT");
            if (string.IsNullOrWhiteSpace(target)) target = "BuildWeb";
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
            // Single threaded WebAssembly can be served by H2O on the same origin.
            var result = BuildPipeline.BuildPlayer(new BuildPlayerOptions {
                scenes = new [] { ScenePath }, target = BuildTarget.WebGL, locationPathName = Path.GetFullPath(target), options = BuildOptions.None
            });
            if (result.summary.result != BuildResult.Succeeded)
                throw new BuildFailedException($"Error al exportar Unity WebGL ({result.summary.result}).");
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
