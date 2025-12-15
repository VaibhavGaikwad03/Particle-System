var canvas = null;
var gl = null;
var bFullscreen = false;
var canvas_original_width;
var canvas_original_height;
var requestAnimationFrame = window.requestAnimationFrame || 
window.mozRequestAnimationFrame || window.oRequestAnimationFrame ||
window.webkitRequestAnimationFrame || window.msRequestAnimationFrame;

// WebGL related variables
var shaderProgramObject = null;

const myAttributes =
{
    AMC_ATTRIBUTE_POSITION:0,
    AMC_ATTRIBUTE_COLOR:1,
}

var vao = null;
var vbo_position = null;
var vbo_color = null;

var mvpUniform;

var perspectiveProjectionMatrix;

var particleSystem;

function main()
{
    // get canvas
    canvas = document.getElementById("VTG");
    if(canvas == null)
    {
        console.log("Canvas element cannot be obtained.\n");
    }
    else
    {
        console.log("Canvas element successfully obtained.\n");
    }

    canvas_original_width = canvas.width;
    canvas_original_height= canvas.height;

    // register our callback functions as event listeners
    window.addEventListener("keydown", keyDown, false);
    window.addEventListener("click", mouseDown, false);
    window.addEventListener("resize", resize, false);

    // initialize
    initialize();

    // warmup resize
    resize();

    // display
    display();
}

function keyDown(event)
{
    // code
    switch(event.keyCode)
    {
        case 70: // F
        case 102: // f
            if (bFullscreen == false)
            {
                toggleFullscreen();
                bFullscreen = true;
            }
            else
            {
                toggleFullscreen();
                bFullscreen = false;
            }
            break;

        case 27: // escape key
            uninitialize();
            window.close();
            break;

        default:
            break;
    }
}

function mouseDown(event)
{
    // code
}

function toggleFullscreen()
{
    // code
    var fullscreen_element = 
    document.fullscreenElement ||  // google chrome
    document.mozFullScreenElement || // firefox
    document.webkitFullscreenElement || // safari
    document.msFullscreenElement || // edge
    null;

    if (fullscreen_element == null)
    {
        if (canvas.requestFullscreen) 
        {
            canvas.requestFullscreen();
        }
        else if (canvas.mozRequestFullScreen)
        {
            canvas.mozRequestFullScreen();
        }
        else if (canvas.webkitRequestFullscreen)
        {
            canvas.webkitRequestFullscreen();
        }
        else if (canvas.msRequestFullscreen)
        {
            canvas.msRequestFullscreen();
        }
    }
    else
    {
        if (document.exitFullscreen)
        {
            document.exitFullscreen();
        }
        else if (document.mozExitFullScreen)
        {
            document.mozExitFullScreen();
        }
        else if (document.webkitExitFullscreen)
        {
            document.webkitExitFullscreen();
        }
        else if (document.msExitFullscreen)
        {
            document.msExitFullscreen();
        }
    }
}

// stub functions
function initialize()
{
    // code
    // get 2D context from canvas
    gl = canvas.getContext("webgl2");
    if(gl == null)
    {
        console.log("Failed to get webgl2 context.\n");
    }
    else
    {
        console.log("Successfully obtained webgl2 context.\n");
    }

    // set viewport width and viewport height
    gl.viewportWidth = canvas.width;
    gl.viewportHeight = canvas.height;

    // enable depth
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    perspectiveProjectionMatrix = mat4.create();

    // clear color
    gl.clearColor(0.0, 0.0, 0.0, 1.0);


    particleSystem = new ParticleSystem(gl, 200000);
    particleSystem.emitter.setEmissionShape(EmissionShape.SPHERE, {radius: 2});

    viewMatrix = mat4.create();
    viewProjMatrix = mat4.create();
    mat4.lookAt(
    viewMatrix,
    [0, 2, 6],
    [0, 0, 0],
    [0, 1, 0]
    );
}

function resize()
{
    // code
    if (bFullscreen == true)
    {
        // browser chya window chi border consider kartana OS nusar border consider keli aslyamule OS neutral output milava mhnun inner width ghetli ahe
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    else 
    {
        canvas.width = canvas_original_width;
        canvas.height = canvas_original_height;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);

    // set perspective projection
    // mat4.perspective(perspectiveProjectionMatrix, 45.0, parseFloat(canvas.width) / parseFloat(canvas.height), 0.1, 100.0);
    mat4.perspective(
        perspectiveProjectionMatrix,
        45.0 * Math.PI / 180.0,
        canvas.width / canvas.height,
        0.1,
        100.0
        );

}

var viewMatrix;
var viewProjMatrix;

let lastTime = performance.now();

function display()
{
    // code
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const now = performance.now();
    const dt = (now - lastTime) * 0.001;
    lastTime = now;

    mat4.multiply(
        viewProjMatrix,
        perspectiveProjectionMatrix,
        viewMatrix
        );

    particleSystem.update(dt);
    particleSystem.render(viewProjMatrix);

    // double buffering
    requestAnimationFrame(display, canvas);

    update();
}

function update()
{
    // code
    
}

function uninitialize()
{
    // code
    if (bFullscreen == true)
    {
        toggleFullscreen();
    }

    if (vbo_position)
    {
        gl.deleteBuffer(vbo_position);
        vbo_position = null;
    }

    if (vao)
    {
        gl.deleteVertexArray(vao);
        vao = null;
    }

    if (shaderProgramObject)
    {
        gl.useProgram(shaderProgramObject);
        var shaderObjects = gl.getAttachedShaders(shaderProgramObject);

        for (let i = 0; i < shaderObjects.length; i++)
        {
            gl.detachShader(shaderProgramObject, shaderObjects[i]);
            gl.deleteShader(shaderObjects[i]);
            shaderObjects[i] = null;
        }

        gl.useProgram(null);
        gl.deleteProgram(shaderProgramObject);
        shaderProgramObject = null;
    }
}
