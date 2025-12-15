function createParticleShaderProgram(gl) 
{
    // Vertex Shader Source
    const vertexShaderSource = 
    `#version 300 es
    in vec2 aQuad;
    in vec3 aPosition;
    in float aScale;
    in vec4 aColor;
    in float aRotation;
    in vec2 aTexCoord;

    uniform mat4 uViewProj;

    out vec4 outColor;
    out vec2 outTexCoord;

    void main() 
    {
        float c = cos(aRotation);
        float s = sin(aRotation);
        mat2 rot = mat2(c, -s, s, c);

        vec2 local = rot * aQuad * aScale;
        vec3 worldPos = aPosition + vec3(local, 0.0);

        outColor = aColor;
        outTexCoord = aTexCoord;

        gl_Position = uViewProj * vec4(worldPos, 1.0);
    }
    `;

    // Fragment Shader Source
    const fragmentShaderSource = 
    `#version 300 es
    precision highp float;

    in vec4 outColor;
    in vec2 outTexCoord;

    uniform sampler2D uTexture; 

    out vec4 fragColor;

    void main() 
    {
        vec4 texColor = texture(uTexture, outTexCoord);
        fragColor = texColor * outColor;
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
    const shaderObject = gl.createShader(type);
    gl.shaderSource(shaderObject, source);
    gl.compileShader(shaderObject);

    if (gl.getShaderParameter(shaderObject, gl.COMPILE_STATUS) == false) 
    {
        let error = gl.getShaderInfoLog(shaderObject);
        if (error.length > 0)
        {
            alert(error);
            gl.deleteShader(shaderObject);
            shaderObject = null;
            return null;
        }
    }

    return shaderObject;
}

function linkProgram(gl, vertexShaderObject, fragmentShaderObject) 
{
    const programObject = gl.createProgram();
    gl.attachShader(programObject, vertexShaderObject);
    gl.attachShader(programObject, fragmentShaderObject);
    gl.linkProgram(programObject);

    if (gl.getProgramParameter(programObject, gl.LINK_STATUS) == false) 
    {
        let error = gl.getProgramInfoLog(programObject);
        if (error.length > 0)
        {
            alert(error);
            gl.deleteProgram(programObject);
            programObject = null;
            return null;
        }
        
    }

    return programObject;
}
