function createParticleShaderProgram(gl) 
{
    const vertexShaderSource = 
    `#version 300 es
    layout(location = 0) in vec2 a_quad;
    layout(location = 1) in vec3 a_position;
    layout(location = 2) in float a_scale;
    layout(location = 3) in vec4 a_color;
    layout(location = 4) in float a_rotation;

    uniform mat4 u_viewProj;

    out vec4 v_color;

    void main() 
    {
        float c = cos(a_rotation);
        float s = sin(a_rotation);
        mat2 rot = mat2(c, -s, s, c);

        vec2 local = rot * a_quad * a_scale;
        vec3 worldPos = a_position + vec3(local, 0.0);

        v_color = a_color;
        gl_Position = u_viewProj * vec4(worldPos, 1.0);
    }
    `;

    // ---------- Fragment Shader Source ----------
    const fragmentShaderSource = `#version 300 es
    precision highp float;

    in vec4 v_color;
    out vec4 outColor;

    void main() 
    {
        outColor = v_color;
    }
    `;

    // Compile shaders
    const vertexShader = compileShader(
        gl,
        gl.VERTEX_SHADER,
        vertexShaderSource
    );

    const fragmentShader = compileShader(
        gl,
        gl.FRAGMENT_SHADER,
        fragmentShaderSource
    );

    // Link program
    const program = linkProgram(gl, vertexShader, fragmentShader);

    return program;
}

function compileShader(gl, type, source) 
{
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) 
    {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }

    return shader;
}

function linkProgram(gl, vertexShader, fragmentShader) 
{
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) 
    {
        console.error("Program link error:", gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        return null;
    }

    return program;
}
