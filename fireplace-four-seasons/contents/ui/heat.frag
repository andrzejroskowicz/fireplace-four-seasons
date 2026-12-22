#version 440
layout(location=0) in vec2 qt_TexCoord0;
layout(location=0) out vec4 fragColor;
layout(std140,binding=0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float power;
    float wood;
    float seconds;
};
float sq(float v){return v*v;}
float h(vec2 p){
    vec3 r=fract(p.xyx*vec3(.1031,.103,.0973));
    r+=dot(r,r.yzx+33.33);
    return fract((r.x+r.y)*r.z);
}
float noise(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),f.x),f.y);
}
// Distance and shading of a charred log lying across the original pair.
vec4 fuel(vec2 p,float flicker){
    vec2 d=p-vec2(844.,524.);
    d=mat2(.999,.046,-.046,.999)*d;
    if(abs(d.x)>106. || abs(d.y)>26.) return vec4(0.);
    float k=noise(d*.23)+.4*noise(d*.71)+.31*noise(d*1.3);
    float radius=18.-.017*d.x+2.6*(noise(d*.10)-.5)+k;
    float edge=length(vec2(max(0.,abs(d.x)-82.)*1.7,d.y))-radius;
    float a=1.-smoothstep(-.95,.85,edge);
    float z=sqrt(max(0.,1.-sq(d.y/radius)));
    vec2 uv=vec2(d.x,asin(clamp(d.y/radius,-1.,1.))*22.);
    uv+=vec2(noise(d*.127)*8.,noise(d*vec2(.06,.14))*4.3)+k*2.35;
    vec2 g=uv/vec2(10.9,5.7);
    g.x+=2.6*h(vec2(floor(g.y),.57));
    vec2 f=abs(fract(g)-.5);
    float coal=h(floor(g));
    float crack=smoothstep(.33,.51,max(f.x,f.y)+.08*(k-.8));
    float light=pow(abs(d.y/radius),2.)+.07+.26*noise(uv*.12);
    float ember=smoothstep(.31,.89,light+.16*coal)*(.91+.16*flicker);
    vec3 bark=vec3(.087,.043,.031)+vec3(.31,.19,.11)*(k*.46+coal*.56)*z;
    bark*=1.-crack*.82;
    bark+=vec3(.95,.25,.034)*ember*(.4+crack*k+.18*coal);
    float cap=length(vec2((d.x-81.)*1.65,d.y))+k*1.6;
    float ring=.5+.5*cos(cap*1.8+k*2.);
    vec3 grain=vec3(.19,.084,.034)*(.46+k*.34+ring*.39);
    grain+=vec3(.68,.21,.035)*smoothstep(12.,17.,cap);
    bark=mix(bark,grain,1.-smoothstep(16.,18.,cap));
    return vec4(bark*a,a);
}
// Buoyant columns. A depth integral of thin emitting shells gives a hot core.
float plume(vec3 p,float base,float width,float height,float lean,float seed,vec2 flow){
    float y=(base-p.y);
    float rise=y/height;
    if(rise<-.02 || rise>1.45)return 0.;
    float t=seconds;
    float roll=sin(2.85*t-y*.051+seed)+.5*sin(5.41*t-y*.113+seed*.67);
    float x=p.x-y*lean-roll*(2.+10.*rise)-flow.x*(9.+18.*rise);
    float z=p.z-flow.y*8.-3.*sin(seed+y*.058-3.1*t);
    float body=1.-length(vec2(x,z*1.34))/width-rise*.88+.38*flow.y;
    float density=.52*smoothstep(-.07,.15,body)+.84*exp(-sq((body-.12)*5.7));
    return density*smoothstep(-1.,10.,y)*(1.-smoothstep(.75,1.42,rise));
}
vec4 flame(float density,float gain) {
    float a=(1.-exp(-density*1.9))*gain;
    vec3 col=mix(vec3(1.,.165,.013),vec3(1.,.72,.24),smoothstep(.06,1.35,density));
    col+=vec3(0.,.20,.42)*smoothstep(1.2,2.1,density);
    return vec4(col*a,a);
}
void main() {
    vec2 q=vec2(600.,300.)+qt_TexCoord0*vec2(480.,340.);
    float t=seconds;
    float flick=.45*sin(t*3.1)+.26*sin(t*6.7)+.21*cos(t*4.4);
    float halo=exp(-sq((q.x-840.)/133.)-sq((q.y-486.)/92.))*power*(.35+.06*flick);
    vec4 layer=vec4(vec3(.99,.232,.023)*halo,halo*.42);
    if(abs(q.x-840.)<156. && q.y>331. && q.y<571.) {
        vec2 st=q*vec2(.040,.024)+vec2(0.,t*2.7);
        float n=noise(st)-.5;
        float m=noise(st*2.21+n)-.5;
        vec2 flow=vec2(1.34*n+.61*m,.92*m+.72*(noise(st*.73+9.)-.5)+.46*(noise(st*4.7)-.5));
        float burn=0.,face=0.;
        float height=67.+108.*power+flick*22.;
        for(int i=0;i<7;i++){
            float z=(float(i)-3.)*4.5;
            burn+=plume(vec3(q.x-803.,q.y,z),533.,21.,height*.91+16.*sin(t*3.45),.21,6.,flow);
            burn+=plume(vec3(q.x-859.,q.y,z),528.,22.,height,-.095,1.5,flow);
            burn+=plume(vec3(q.x-896.,q.y,z),535.,13.,height*.61+17.*sin(t*2.35),-.19,4.3,flow);
            burn+=plume(vec3(q.x-767.,q.y,z),543.,11.,height*.46,.18,2.6,flow);
            if(wood>.001) {
                face+=plume(vec3(q.x-835.,q.y,z),544.,11.,height*.50+16.*sin(4.6*t),.15,9.,flow);
                face+=plume(vec3(q.x-906.,q.y,z),545.,8.,height*.30,.11,11.,flow);
            }
        }
        float behind=1.-smoothstep(514.,522.,q.y-abs(q.x-838.)*.21);
        vec4 back=flame(burn*.316,pow(power,.62)*behind*smoothstep(333.,369.,q.y));
        layer=back+layer*(1.-back.a);
        if(wood>.001){
            vec4 logPiece=fuel(q,flick)*wood;
            layer=logPiece+layer*(1.-logPiece.a);
            vec4 front=flame(face*.36,wood*.98);
            layer=front+layer*(1.-front.a);
        }
    }
    fragColor=layer*qt_Opacity;
}
