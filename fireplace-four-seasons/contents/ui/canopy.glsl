// The crown is a pair of articulated boughs in front of the sky.
// Intersect the camera ray with the rotated bough's local tangent plane.
// The resting limb points out of the picture plane (dz/dx = slope).
vec2 jointLocal(vec2 p, vec2 pivot, float lift, float yaw, float slope) {
    vec2 d=p-pivot;
    float c=cos(lift), s=sin(lift);
    vec2 local=vec2(c*d.x+s*d.y,c*d.y-s*d.x);
    local.x/=cos(yaw)+slope*sin(yaw);
    return pivot+local;
}

// Coordinates in the 1024 x 512 rest pose. Both the forest and the
// fireworks use the same pose for occlusion, including partial snow.
vec2 canopySample(vec2 uv, vec4 pose) {
    if (dot(pose,pose)==0. || uv.y>=.0600) return uv;
    vec2 p=uv*vec2(1024.,2048.);
    bool left=p.x<512.;
    float span=left ? p.x : 1024.-p.x;
    float foot=left ? 104. : 53.;
    if (span<=foot || (!left && span>328.)) return uv;
    // Keep roots, lower tree line, ridge and the intervening valley fixed.
    float limit=left ? 119. : 104.;
    float mask=smoothstep(foot,foot+66.,span)*(1.-smoothstep(limit-32.,limit,p.y));
    if (!left) mask*=1.-smoothstep(316.,328.,span);
    if (mask<=0.) return uv;
    vec2 point=vec2(span,p.y);
    float signX=left?1.:-1.;
    vec2 anchor=left?vec2(115.,62.):vec2(55.,76.);
    vec2 elbow=left?vec2(267.,58.):vec2(149.,36.);
    vec2 fork=left?vec2(353.,57.):vec2(205.,35.);
    vec2 local=jointLocal(point,anchor,signX*pose.x,pose.z,.20*signX);
    float reach=smoothstep(elbow.x-40.,elbow.x+45.,span);
    local=mix(local,jointLocal(local,elbow,signX*pose.y,.58*pose.z,.32*signX),reach);
    float twig=smoothstep(fork.x-16.,fork.x+46.,span);
    float side=mix(-.8,1.,smoothstep(fork.y-14.,fork.y+12.,point.y));
    local=mix(local,jointLocal(local,fork,pose.w*side,0.,0.),twig);
    vec2 shift=(local-point)*vec2(signX,1.)*mask;
    // Leave room for filtering along the atlas boundaries.
    shift.y*=smoothstep(3.,16.,p.y);
    return uv+shift/vec2(1024.,2048.);
}
