class Particle
{
    constructor()
    {
        this.position = [0.0, 0.0, 0.0];
        this.velocity = [0.0, 0.0, 0.0];

        this.age = 0;
        this.life = 1.0;
        this.active = false;

        this.rotation = 0;
        this.color = [1.0, 1.0, 1.0, 1.0];
        this.scale = 1.0;

        this.startVelocity = [0.0, 0.0, 0.0];
        this.endVelocity = [0.0, 0.0, 0.0];

        this.startOpacity = 1.0;
        this.endOpacity = 0.0;

        this.startScale = 1.0;
        this.endScale = 0.0;
    }
}