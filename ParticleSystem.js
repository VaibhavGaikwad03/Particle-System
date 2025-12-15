class ParticleSystem
{
    constructor(gl, maxParticles)
    {
        this.emitter = new ParticleEmitter(maxParticles);
        this.renderer = new ParticleRenderer(gl, maxParticles);
    }

    update(dt)
    {
        this.emitter.emit(100);
        this.emitter.update(dt);
    }

    render(viewProjectionMatrix)
    {
        this.renderer.render(this.emitter.particles, viewProjectionMatrix);
    }
}