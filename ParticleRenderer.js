class ParticleRenderer
{
    constructor(gl, maxParticles)
    {
        this.gl = gl;
        this.shaderProgram = createParticleShaderProgram(gl);
        this.vao = null;
        this.quadBuffer = null;
        this.instanceBuffer = null;
        this.quadUVBuffer = null;

        this.instanceData = new Float32Array(maxParticles * 10);
        this.stride = 10 * 4;

        this.texture = loadGLTexture("water.jpg");

        this.createVAO(maxParticles);
    }

    createVAO(maxParticles)
    {
        const gl = this.gl;

        this.vao = gl.createVertexArray();
        gl.bindVertexArray(this.vao);

        const quad = new Float32Array([
            -0.5, -0.5, 0.5, -0.5,
            -0.5, 0.5, 0.5, 0.5
        ]);

        const quadUVs = new Float32Array([
            0.0, 0.0,
            1.0, 0.0,
            0.0, 1.0,
            1.0, 1.0
        ]);

        this.quadBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        this.instanceBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, maxParticles * this.stride, gl.DYNAMIC_DRAW);

        // position
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, this.stride, 0);
        gl.vertexAttribDivisor(1, 1);

        // scale
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 1, gl.FLOAT, false, this.stride, 3 * 4);
        gl.vertexAttribDivisor(2, 1);

        // color
        gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(3, 4, gl.FLOAT, false, this.stride, 4 * 4);
        gl.vertexAttribDivisor(3, 1);

        // rotation
        gl.enableVertexAttribArray(4);
        gl.vertexAttribPointer(4, 1, gl.FLOAT, false, this.stride, 8 * 4);
        gl.vertexAttribDivisor(4, 1);

        this.quadUVBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadUVBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, quadUVs, gl.STATIC_DRAW);

        gl.enableVertexAttribArray(5);
        gl.vertexAttribPointer(5, 2, gl.FLOAT, false, 0, 0);

        gl.bindVertexArray(null);
    }

    render(particles, viewProjectionMatrix)
    {
        const gl = this.gl;
        let count = 0;

        for (const particle of particles)
        {
            if (particle.active == false)
            {
                continue;
            }

            const i = count * 10;
            this.instanceData[i] = particle.position[0]; // 1 
            this.instanceData[i + 1] = particle.position[1]; // 2
            this.instanceData[i + 2] = particle.position[2]; // 3
            this.instanceData[i + 3] = particle.scale; // 4
            this.instanceData.set(particle.color, i + 4); // 5 to 8
            this.instanceData[i + 8] = particle.rotation; // 9

            count++;
        }

        gl.useProgram(this.shaderProgram);
        gl.uniformMatrix4fv(
            gl.getUniformLocation(this.shaderProgram, "uViewProj"),
            false,
            viewProjectionMatrix
        );

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);

        let textureUniform = gl.getUniformLocation(this.shaderProgram, "uTexture");
        gl.uniform1i(textureUniform, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instanceData);

        gl.bindVertexArray(this.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    }
}