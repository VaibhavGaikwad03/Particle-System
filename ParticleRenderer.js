class ParticleRenderer
{
    constructor(gl, maxParticles)
    {
        this.gl = gl;
        this.program = createParticleShaderProgram(gl);

        this.instanceData = new Float32Array(maxParticles * 10);
        this.stride = 10 * 4;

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
            this.instanceData[i] = particle.position[0];
            this.instanceData[i + 1] = particle.position[1];
            this.instanceData[i + 2] = particle.position[2];
            this.instanceBuffer[i + 3] = particle.scale;
            this.instanceData.set(particle.color, i + 4);
            this.instanceBuffer[i + 8] = particle.rotation;

            count++;
        }

        gl.useProgram(this.program);
        gl.uniformMatrix4fv(
            gl.getUniformLocation(this.program, "u_viewProj"),
            false,
            viewProjectionMatrix
        );

        gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instanceData);

        gl.bindVertexArray(this.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    }
}