export class HazardManager {
  constructor(levelHazards = []) {
    this.warnedMud = false;
    this.hazards = levelHazards.map((h, idx) => ({
      ...h,
      id: idx,
      originX: h.x,
      originY: h.y,
      angle: idx * 1.4,
      triggeredCooldown: 0,
    }));
  }

  update(dt, player, bounds) {
    const events = [];

    for (const h of this.hazards) {
      h.triggeredCooldown = Math.max(0, h.triggeredCooldown - dt);

      if (h.type === 'boar') {
        h.angle += dt * 1.35;
        const radius = h.patrolRadius || 80;
        h.x = Math.max(24, Math.min(bounds.width - 24, h.originX + Math.cos(h.angle) * radius));
        h.y = Math.max(24, Math.min(bounds.height - 24, h.originY + Math.sin(h.angle * 0.8) * radius * 0.7));
      }

      const dist = Math.hypot(player.x - h.x, player.y - h.y);
      const hitDist = player.r + h.r - 4;

      if (dist < hitDist) {
        if (h.type === 'bog') {
          player.slowTimer = 0.25;
          if (!this.warnedMud) {
            this.warnedMud = true;
            events.push({ type: 'mud', label: 'Mud! It slows you down — stick to solid ground.' });
          }
        } else if (h.type === 'briar') {
          player.slowTimer = 0.2;
          if (h.triggeredCooldown <= 0 && player.damage(12)) {
            h.triggeredCooldown = 1.0;
            events.push({ type: 'damage', label: 'Briar Thorns (-12 HP)' });
          }
        } else if (h.type === 'snare') {
          if (h.triggeredCooldown <= 0 && player.damage(20)) {
            player.slowTimer = 1.1;
            h.triggeredCooldown = 4.0;
            events.push({ type: 'damage', label: 'Poacher Snare! (-20 HP)' });
          }
        } else if (h.type === 'boar') {
          if (h.triggeredCooldown <= 0 && player.damage(24)) {
            h.triggeredCooldown = 1.4;
            events.push({ type: 'damage', label: 'Territorial Boar! (-24 HP)' });
          }
        }
      }
    }

    return events;
  }

  draw(ctx) {
    for (const h of this.hazards) {
      ctx.save();
      ctx.translate(h.x, h.y);

      if (h.type === 'bog') {
        // Outer wet rim
        ctx.fillStyle = 'rgba(72, 50, 32, 0.85)';
        ctx.beginPath();
        ctx.arc(0, 0, h.r, 0, Math.PI * 2);
        ctx.fill();
        // Inner deep mud
        ctx.fillStyle = 'rgba(46, 31, 19, 0.92)';
        ctx.beginPath();
        ctx.arc(0, 0, h.r * 0.78, 0, Math.PI * 2);
        ctx.fill();
        // Glossy sheen
        ctx.fillStyle = 'rgba(168, 138, 102, 0.35)';
        ctx.beginPath();
        ctx.ellipse(-h.r * 0.24, -h.r * 0.22, h.r * 0.32, h.r * 0.16, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(180, 146, 104, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, h.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = 'bold 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#e7d5bc';
        ctx.fillText('MUD', 0, 2);
      } else if (h.type === 'briar') {
        ctx.fillStyle = 'rgba(92, 42, 48, 0.65)';
        ctx.beginPath();
        ctx.arc(0, 0, h.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c45b67';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (h.r * 0.4), Math.sin(a) * (h.r * 0.4));
          ctx.lineTo(Math.cos(a) * h.r, Math.sin(a) * h.r);
          ctx.stroke();
        }
      } else if (h.type === 'snare') {
        ctx.strokeStyle = h.triggeredCooldown > 0 ? 'rgba(180,180,180,0.35)' : '#e55b5b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, h.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-7, -7);
        ctx.lineTo(7, 7);
        ctx.moveTo(7, -7);
        ctx.lineTo(-7, 7);
        ctx.stroke();
      } else if (h.type === 'boar') {
        ctx.fillStyle = '#4e3629';
        ctx.beginPath();
        ctx.arc(0, 0, h.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e55b5b';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Tusks
        ctx.fillStyle = '#f3ead8';
        ctx.beginPath();
        ctx.arc(8, -6, 3, 0, Math.PI * 2);
        ctx.arc(8, 6, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
