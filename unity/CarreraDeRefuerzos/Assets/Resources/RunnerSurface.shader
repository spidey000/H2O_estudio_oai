Shader "H2O/Runner Surface" {
    Properties {
        _Color ("Color", Color) = (1,1,1,1)
        _MainTex ("Albedo", 2D) = "white" {}
    }
    SubShader {
        Tags { "RenderType"="Opaque" }
        Pass {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_fog
            #include "UnityCG.cginc"
            fixed4 _Color;
            sampler2D _MainTex;
            struct Input { float4 vertex : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
            struct Output { float4 pos : SV_POSITION; half shade : TEXCOORD0; float2 uv : TEXCOORD1; UNITY_FOG_COORDS(2) };
            Output vert(Input v) {
                Output o;
                o.pos = UnityObjectToClipPos(v.vertex);
                o.shade = .59 + .41 * saturate(dot(UnityObjectToWorldNormal(v.normal), normalize(half3(-.6,.8,-.25))));
                o.uv = v.uv;
                UNITY_TRANSFER_FOG(o,o.pos);
                return o;
            }
            fixed4 frag(Output i) : SV_Target {
                fixed4 c = fixed4(tex2D(_MainTex,i.uv).rgb * _Color.rgb * i.shade,1);
                UNITY_APPLY_FOG(i.fogCoord,c);
                return c;
            }
            ENDCG
        }
    }
}
