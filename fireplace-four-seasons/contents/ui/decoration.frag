#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec4 geometry;
    vec4 params;
};
layout(binding = 1) uniform sampler2D source;
float sq(float a) { return a*a; }
float pool(vec2 q,vec2 span) { vec2 d=q/span; return exp(-dot(d,d)); }
vec4 over(vec4 a,vec4 b){return a+(1.-a.a)*b;}
float rim(float x,float a,float b,float c,float d){return mix(c,d,clamp((x-a)/(b-a),0.,1.));}
// Foreground silhouettes in the same 1672 x 941 room coordinates as the glass.
float behindSeat(vec2 q){
    float x=q.x,y=q.y;
    float leather=473.+.007*sq(x)+.00024*pow(max(x-3.,0.),3.);
    float wool=rim(x,65.,91.,589.,596.)+rim(x,94.,121.,0.,-13.)
              +rim(x,143.,171.,0.,17.)+rim(x,186.,214.,0.,5.)+rim(x,217.,243.,0.,25.);
    wool+=2.2*sin(x*.195)+1.4*cos(x*.36);
    float seat=min(leather,min(wool,629.+.00085*sq(x-234.)));
    float cover=smoothstep(-1.6,1.6,seat-y);
    float rack=309.+.00077*sq(y-572.);
    float logs=max(rack-x,522.+.018*sq(min(x-338.,0.))-y);
    return cover*smoothstep(-1.,1.,logs);
}
void main() {
    float padding=params.z;
    vec2 span=geometry.zw;
    vec2 f=qt_TexCoord0*(span+2.*padding);
    vec2 uv=(f-padding)/span;
    vec2 q=geometry.xy+f;
    vec2 d=(uv-vec2(.5,1.))*span;
    float t=params.x*.104719755;
    vec4 art=texture(source,clamp(uv,vec2(.0),vec2(1.)));
    if(any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.)))) art=vec4(0.);
    vec4 behind=vec4(0.);
    float visible=1.;
    if(params.y<1.5){
        visible=behindSeat(q);
        // Individual strings breathe slowly out of phase. Only the bulbs emit light.
        float lit=smoothstep(.43,.88,art.r)*smoothstep(.21,.60,art.g);
        float glint=.72+.18*sin(15.*t+q.x*.037+q.y*.06)+.10*cos(22.*t+q.x*.084);
        art.rgb*=vec3(1.,.98,.96);
        art.rgb+=lit*glint*vec3(.39,.30,.15)*art.a;
        vec2 delta=(uv-vec2(.501,.036))*span;
        float star=.19*pool(delta,vec2(22.))*(.91+.09*sin(13.*t));
        behind=vec4(vec3(1.,.64,.18)*star,star);
    } else {
        bool pumpkin=params.y<2.5;
        float flicker=.90+.048*sin(t*53.)+.036*cos(t*89.)+.016*sin(t*167.);
        float contact=pool(d+vec2(.0,5.),vec2(pumpkin?58.:70.,6.));
        behind=vec4(.036,.012,.002,.94)*contact;
        if(pumpkin){
            float halo=pool(d+vec2(2.,62.),vec2(68.,62.));
            float glow=(.24*halo+.39*pool(d+vec2(2.,5.),vec2(64.,10.)))*flicker;
            glow*=1.-smoothstep(.92,1.,max(abs(qt_TexCoord0.x-.5),abs(qt_TexCoord0.y-.5))*2.);
            behind=over(behind,vec4(1.,.34,.029,1.)*glow);
            float light=smoothstep(.45,.78,art.g)*smoothstep(.75,.93,art.r);
            art.rgb*=mix(vec3(.87,.75,.66),vec3(1.1,.98,.85)*flicker,light);
            art.rgb+=vec3(.024,.022,.003)*light*art.a;
        }else{
            art.rgb*=vec3(.91,.81,.72)*mix(.83,1.1,uv.x);
        }
    }
    fragColor=over(art,behind)*visible*qt_Opacity;
}
