Shader "H2O/Runner Surface" {
    Properties { _Color ("Color", Color) = (1,1,1,1) }
    SubShader {
        Tags { "RenderType"="Opaque" }
        Pass {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_fog
            #include "UnityCG.cginc"
            fixed4 _Color;
            struct Input { float4 vertex : POSITION; float3 normal : NORMAL; };
            struct Output { float4 pos : SV_POSITION; half shade : TEXCOORD0; UNITY_FOG_COORDS(1) };
            Output vert(Input v) {
                Output o;
                o.pos = UnityObjectToClipPos(v.vertex);
                o.shade = .59 + .41 * saturate(dot(UnityObjectToWorldNormal(v.normal), normalize(half3(-.6,.8,-.25))));
                UNITY_TRANSFER_FOG(o,o.pos);
                return o;
            }
            fixed4 frag(Output i) : SV_Target {
                fixed4 c = fixed4(_Color.rgb * i.shade,1);
                UNITY_APPLY_FOG(i.fogCoord,c);
                return c;
            }
            ENDCG
        }
    }
}
