using UnityEditor;
using UnityEngine;

namespace H2O.Runner.Editor
{
    public sealed class RunnerCharacterImporter : AssetPostprocessor
    {
        private const string Models = "Assets/Resources/RunnerModels/";

        private void OnPreprocessModel()
        {
            if (assetPath != Models + "IronMan.fbx" && assetPath != Models + "Ultron.fbx") return;
            var importer = (ModelImporter)assetImporter;
            importer.animationType = ModelImporterAnimationType.Generic;
            importer.optimizeGameObjects = false;
            importer.skinWeights = ModelImporterSkinWeights.Standard;
            importer.importAnimation = false;
        }

        private void OnPreprocessTexture()
        {
            if (assetPath != Models + "IronManAlbedo.png" && assetPath != Models + "UltronAlbedo.png") return;
            var importer = (TextureImporter)assetImporter;
            importer.npotScale = TextureImporterNPOTScale.None;
            importer.wrapMode = TextureWrapMode.Clamp;
            importer.sRGBTexture = true;
            importer.mipmapEnabled = true;
        }
    }
}
