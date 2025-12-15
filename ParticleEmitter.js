const EmissionShape =
{
    POINT: 0,
    SPHERE: 1,
    BOX: 2,
    CIRCLE: 3,
    CONE: 4,
};

class ParticleEmitter
{
    constructor(maxParticles)
    {
        this.particles = [];

        this.shape = EmissionShape.POINT;
        this.shapeParams = {};

        for (let i = 0; i < maxParticles; i++)
        {
            this.particles.push(new Particle());
        }
    }

    setEmissionShape(shape, params = {})
    {
        this.shape = shape;
        this.shapeParams = params;
    }

    emit(count)
    {
        for (const particle of this.particles)
        {
            if (particle.active == false && count > 0)
            {
                particle.active = true;
                particle.age = 0;
                particle.life = 2.0;

                const spawnPosition = this.computeSpawnPosition();

                // particle.position[0] = 0;
                // particle.position[1] = 0;
                // particle.position[2] = 0;
                particle.position = spawnPosition.slice();

                particle.startVelocity = [(Math.random() - 0.5) * 1.0, Math.random() * 1.0, 0.0];
                // particle.startVelocity = [0.0, 0.0, 0.0];
                particle.endVelocity = [0.0, 1.1, 0.0];

                particle.velocity = particle.startVelocity.slice();

                particle.startOpacity = 1.0;
                particle.endOpacity = 0.0;

                particle.startScale = 0.01;
                particle.endScale = 0.02;
                particle.scale = particle.startScale;

                particle.color = [1.0, 1.0, 1.0, particle.startOpacity];
                particle.rotation = Math.random() * Math.PI * 2.0;

                count = count - 1;
            }
        }
    }

    update(deltaTime)
    {
        for (const particle of this.particles)
        {
            if (particle.active == false)
            {
                continue;
            }

            particle.age += deltaTime;

            if (particle.age >= particle.life)
            {
                particle.active = false;
                continue;
            }

            const lifeProgress= particle.age / particle.life;

            particle.velocity[0] = lerp(particle.startVelocity[0], particle.endVelocity[0], lifeProgress);
            particle.velocity[1] = lerp(particle.startVelocity[1], particle.endVelocity[1], lifeProgress);
            particle.velocity[2] = lerp(particle.startVelocity[2], particle.endVelocity[2], lifeProgress);

            particle.color[3] = lerp(particle.startOpacity, particle.endOpacity, lifeProgress);

            particle.scale = lerp(particle.startScale, particle.endScale, lifeProgress);

            particle.position[0] += particle.velocity[0] * deltaTime;
            particle.position[1] += particle.velocity[1] * deltaTime;
            particle.position[2] += particle.velocity[2] * deltaTime;
        }
    }

    computeSpawnPosition()
    {
        switch (this.shape)
        {
            case EmissionShape.POINT:
                return [0.0, 0.0, 0.0];
                break;

            case EmissionShape.SPHERE:
                return this.spawnInSphere(this.shapeParams.radius || 1);
                break;

            case EmissionShape.BOX:
                return this.spawnInBox(
                    this.shapeParams.width || 1,
                    this.shapeParams.height || 1,
                    this.shapeParams.depth || 1
                );
                break;

            case EmissionShape.CIRCLE:
                return this.spawnInCircle(this.shapeParams.radius || 1);
                break;

            case EmissionShape.CONE:
                return this.spawnInCone(
                    this.shapeParams.radius || 1,
                    this.shapeParams.height || 1
                );
                break;
            
            default:
                return [0.0, 0.0, 0.0];
        }
    }
    
    spawnInSphere(radius)
    {
        let x, y, z;

        do
        {
            x = Math.random() * 2 - 1;
            y = Math.random() * 2 - 1;
            z = Math.random() * 2 - 1;
        } while((x * x) + (y * y) + (z * z) > 1);

        return [
            x * radius,
            y * radius,
            z * radius
        ];
    }

    spawnInBox(width, height, depth)
    {
        return[
            (Math.random() - 0.5) * width,
            (Math.random() - 0.5) * height,
            (Math.random() - 0.5) * depth
        ];
    }

    spawnInCircle(radius)
    {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * radius;

        return [
            Math.cos(angle) * r,
            0.0,
            Math.sin(angle) * r
        ];
    }

    spawnInCone(radius, height)
    {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * radius;
        const y = Math.random() * height;

        return [
            Math.cos(angle) * r,
            y,
            Math.sin(angle) * r
        ];
    }
}
