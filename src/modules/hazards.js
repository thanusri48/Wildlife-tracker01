export class HazardManager {
  constructor(levelHazards = [], speedMultiplier = 1) {
    this.warnedMud = false;
    this.speedMultiplier = speedMultiplier;
    this.hazards = levelHazards.map((h, idx) => ({
      ...h,
      id: idx,
      originX: h.x,
      originY: h.y,
      angle: idx * 1.4,
      waypointIdx: 1,
      waypointDir: 1,
      nearPlayer: false,
      animPhase: idx * 0.9,
      triggeredCooldown: 0,
    }));
  }

  update(dt, player, bounds) {
    const events = [];

    for (const h of this.hazards) {
      h.triggeredCooldown = Math.max(0, h.triggeredCooldown - dt);
      h.animPhase += dt * 6;

      if (h.type === 'boar') {
        h.angle += dt * 1.35 * this.speedMultiplier;
        const radius = h.patrolRadius || 80;
        h.x = Math.max(24, Math.min(bounds.width - 24, h.originX + Math.cos(h.angle) * radius));
        h.y = Math.max(24, Math.min(bounds.height - 24, h.originY + Math.sin(h.angle * 0.8) * radius * 0.7));
      } else if (h.type === 'snake' && Array.isArray(h.waypoints) && h.waypoints.length >= 2) {
        const target = h.waypoints[h.waypointIdx];
        const dx = target.x - h.x;
        const dy = target.y - h.y;
        const d = Math.hypot(dx, dy);
        const speed = (h.speed || 95) * this.speedMultiplier;
        if (d <= speed * dt + 1) {
          h.x = target.x;
          h.y = target.y;
          if (h.waypoints.length === 2) {
            h.waypointIdx = h.waypointIdx === 0 ? 1 : 0;
          } else {
            h.waypointIdx = (h.waypointIdx + 1) % h.waypoints.length;
          }
        } else {
          h.angle = Math.atan2(dy, dx);
          h.x += (dx / d) * speed * dt;
          h.y += (dy / d) * speed * dt;
        }
      }

      const dist = Math.hypot(player.x - h.x, player.y - h.y);
      h.nearPlayer = h.type === 'snake' && dist < 115;
      const hitDist = player.r + h.r - 4;

      if (dist < hitDist) {
        if (h.type === 'bog') {
          player.slowTimer = 0.25;
          if (!this.warnedMud) {
            this.warnedMud = true;
            events.push({ type: 'mud', label: 'Mud! It slows you down — stick to solid ground.' });
          }
        } else if (h.type === 'snake') {
          if (player.loseHeart(1.5)) {
            events.push({ type: 'bite', label: 'Snake bite! (-1 ♥)' });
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
    // Draw fixed snake patrol routes underneath hazards
    for (const h of this.hazards) {
      if (h.type === 'snake' && Array.isArray(h.waypoints) && h.waypoints.length >= 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 190, 92, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        h.waypoints.forEach((wp, idx) => {
          if (idx === 0) ctx.moveTo(wp.x, wp.y);
          else ctx.lineTo(wp.x, wp.y);
        });
        if (h.waypoints.length > 2) ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);

        for (const wp of h.waypoints) {
          ctx.fillStyle = 'rgba(255, 190, 92, 0.85)';
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    for (const h of this.hazards) {
      ctx.save();
      ctx.translate(h.x, h.y);

      if (h.type === 'snake') {
        if (h.nearPlayer) {
          ctx.strokeStyle = 'rgba(255, 92, 92, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, h.r + 10 + Math.sin(h.animPhase * 2) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.rotate(h.angle);
        ctx.strokeStyle = '#689f38';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-14, Math.sin(h.animPhase) * 4);
        ctx.quadraticCurveTo(-5, -Math.sin(h.animPhase) * 5, 4, Math.sin(h.animPhase) * 3);
        ctx.lineTo(11, 0);
        ctx.stroke();

        // Viper diamond head
        ctx.fillStyle = '#8bc34a';
        ctx.beginPath();
        ctx.ellipse(12, 0, 5.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Forked tongue
        ctx.strokeStyle = '#ff595e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(17, 0);
        ctx.lineTo(21, -2);
        ctx.moveTo(17, 0);
        ctx.lineTo(21, 2);
        ctx.stroke();

        ctx.restore();

        if (h.nearPlayer) {
          ctx.save();
          ctx.font = 'bold 14px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ff595e';
          ctx.fillText('⚠ SNAKE!', h.x, h.y - h.r - 14);
          ctx.restore();
        }
        continue;
      }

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
