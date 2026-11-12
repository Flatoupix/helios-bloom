import { TILES, ATMOSPHERES, GRID_RADIUS } from './config.js';
import {
  hexToPixel,
  pixelToHex,
  parseHexKey,
  getNeighbors,
  ISO_SQUASH_Y
} from './hex.js';

function drawHexPolygon(ctx, cx, cy, size, squashY = ISO_SQUASH_Y) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    const vx = cx + size * Math.cos(angle);
    const vy = cy + size * Math.sin(angle) * squashY;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}

function getHexVertices(cx, cy, size, squashY = ISO_SQUASH_Y) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push({
      x: cx + size * Math.cos(angle),
      y: cy + size * Math.sin(angle) * squashY
    });
  }
  return pts;
}

/**
 * Dessine l'illustration vectorielle Solarpunk détaillée d'une tuile
 * (utilisé sur le plateau 3D ET dans les médaillons UI/Codex).
 */
export function drawTileIllustration(ctx, tileId, cx, cy, size, time = 0) {
  ctx.save();
  ctx.translate(cx, cy);

  switch (tileId) {
    case 'rock': {
      // Monolithe d'argile ancienne avec mousse et gravure solaire endormie
      ctx.fillStyle = '#8D7B71';
      ctx.beginPath();
      ctx.moveTo(-size * 0.44, size * 0.14);
      ctx.lineTo(-size * 0.32, -size * 0.46);
      ctx.lineTo(size * 0.06, -size * 0.58);
      ctx.lineTo(size * 0.38, -size * 0.25);
      ctx.lineTo(size * 0.42, size * 0.16);
      ctx.closePath();
      ctx.fill();

      // Face éclairée
      ctx.fillStyle = '#A8968B';
      ctx.beginPath();
      ctx.moveTo(-size * 0.32, -size * 0.46);
      ctx.lineTo(size * 0.06, -size * 0.58);
      ctx.lineTo(size * 0.02, size * 0.16);
      ctx.lineTo(-size * 0.44, size * 0.14);
      ctx.closePath();
      ctx.fill();

      // Taches de mousse tendre
      ctx.fillStyle = '#6B9E78';
      ctx.beginPath();
      ctx.ellipse(-size * 0.12, -size * 0.38, size * 0.18, size * 0.09, -0.3, 0, Math.PI * 2);
      ctx.ellipse(size * 0.2, size * 0.06, size * 0.16, size * 0.08, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Rune circulaire gravée
      ctx.strokeStyle = 'rgba(233, 196, 106, 0.55)';
      ctx.lineWidth = Math.max(1.2, size * 0.045);
      ctx.beginPath();
      ctx.arc(size * 0.05, -size * 0.16, size * 0.13, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'flora_1': {
      // Pousse Sauvage : monticule d'humus fertile + tige souple + 3 feuilles vibrantes + bourgeon doré
      const sway = Math.sin(time * 2.4 + cx * 0.03) * size * 0.05;

      ctx.fillStyle = '#7F5539';
      ctx.beginPath();
      ctx.ellipse(0, size * 0.14, size * 0.34, size * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#40916C';
      ctx.lineWidth = Math.max(2, size * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, size * 0.12);
      ctx.quadraticCurveTo(sway * 0.6, -size * 0.18, sway, -size * 0.44);
      ctx.stroke();

      // Feuille gauche
      ctx.fillStyle = '#52B788';
      ctx.beginPath();
      ctx.ellipse(-size * 0.2 + sway * 0.5, -size * 0.2, size * 0.22, size * 0.11, -0.55, 0, Math.PI * 2);
      ctx.fill();

      // Feuille droite
      ctx.fillStyle = '#74C69D';
      ctx.beginPath();
      ctx.ellipse(size * 0.21 + sway * 0.6, -size * 0.26, size * 0.22, size * 0.11, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Bourgeon floral blanc/or au sommet
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(sway, -size * 0.48, size * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc(sway - size * 0.03, -size * 0.51, size * 0.045, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flora_2': {
      // Jardin Hydroponique en terrasse bois & terre cuite + fleurs mellifères
      const sway = Math.sin(time * 2.1 + cy * 0.04) * size * 0.035;

      // Bac en cèdre/terracotta
      ctx.fillStyle = '#B5654B';
      ctx.beginPath();
      ctx.roundRect(-size * 0.46, -size * 0.02, size * 0.92, size * 0.26, size * 0.09);
      ctx.fill();

      ctx.fillStyle = '#D88C6F';
      ctx.beginPath();
      ctx.roundRect(-size * 0.46, -size * 0.06, size * 0.92, size * 0.12, size * 0.06);
      ctx.fill();

      // Rigole d'eau turquoise
      ctx.fillStyle = '#56CFE1';
      ctx.beginPath();
      ctx.roundRect(-size * 0.36, -size * 0.03, size * 0.72, size * 0.06, size * 0.03);
      ctx.fill();

      // Buissons étagés
      const bushes = [
        { x: -size * 0.24, y: -size * 0.2, r: size * 0.22, col: '#2D6A4F' },
        { x: size * 0.22, y: -size * 0.18, r: size * 0.21, col: '#40916C' },
        { x: sway, y: -size * 0.34, r: size * 0.26, col: '#52B788' }
      ];
      for (const b of bushes) {
        ctx.fillStyle = b.col;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Petites fleurs corail et ambre
      const flowers = [
        { x: -size * 0.26, y: -size * 0.26, c: '#FF8FA3' },
        { x: size * 0.04 + sway, y: -size * 0.44, c: '#FFD166' },
        { x: size * 0.24, y: -size * 0.25, c: '#FFB703' }
      ];
      for (const f of flowers) {
        ctx.fillStyle = f.c;
        ctx.beginPath();
        ctx.arc(f.x, f.y, size * 0.065, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'flora_3': {
      // Serre Art-Nouveau : dôme de bioglass émeraude/ambre à nervures de laiton doré
      const glint = 0.55 + 0.35 * Math.sin(time * 2.2 + cx * 0.05);

      // Socle en pierre claire
      ctx.fillStyle = '#E6CCB2';
      ctx.beginPath();
      ctx.ellipse(0, size * 0.12, size * 0.48, size * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Verrière en ogive douce
      const domeGrad = ctx.createLinearGradient(-size * 0.35, -size * 0.62, size * 0.35, size * 0.12);
      domeGrad.addColorStop(0, `rgba(255, 232, 163, ${0.88 * glint + 0.12})`);
      domeGrad.addColorStop(0.5, 'rgba(116, 198, 157, 0.88)');
      domeGrad.addColorStop(1, 'rgba(45, 106, 79, 0.92)');

      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.moveTo(-size * 0.42, size * 0.1);
      ctx.quadraticCurveTo(-size * 0.42, -size * 0.52, 0, -size * 0.66);
      ctx.quadraticCurveTo(size * 0.42, -size * 0.52, size * 0.42, size * 0.1);
      ctx.closePath();
      ctx.fill();

      // Feuillage intérieur en silhouette
      ctx.fillStyle = 'rgba(27, 67, 50, 0.55)';
      ctx.beginPath();
      ctx.arc(-size * 0.1, -size * 0.1, size * 0.18, 0, Math.PI * 2);
      ctx.arc(size * 0.12, -size * 0.16, size * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Arches Art-Nouveau en laiton
      ctx.strokeStyle = '#E9A825';
      ctx.lineWidth = Math.max(1.5, size * 0.055);
      ctx.beginPath();
      ctx.moveTo(-size * 0.42, size * 0.1);
      ctx.quadraticCurveTo(-size * 0.42, -size * 0.52, 0, -size * 0.66);
      ctx.quadraticCurveTo(size * 0.42, -size * 0.52, size * 0.42, size * 0.1);
      ctx.moveTo(0, -size * 0.66);
      ctx.lineTo(0, size * 0.12);
      ctx.moveTo(-size * 0.22, size * 0.11);
      ctx.quadraticCurveTo(-size * 0.2, -size * 0.36, 0, -size * 0.66);
      ctx.moveTo(size * 0.22, size * 0.11);
      ctx.quadraticCurveTo(size * 0.2, -size * 0.36, 0, -size * 0.66);
      ctx.stroke();

      // Fleururon solaire au sommet
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(0, -size * 0.7, size * 0.075, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flora_4': {
      // Tour Héliotrope : tour en bois clair drapée de jardins verticaux + voiles éoliennes rotatives (façon Nausicaä)
      // Corps de la tour
      const towerGrad = ctx.createLinearGradient(-size * 0.25, -size * 0.75, size * 0.25, size * 0.18);
      towerGrad.addColorStop(0, '#FAEDCD');
      towerGrad.addColorStop(1, '#D4A373');
      ctx.fillStyle = towerGrad;
      ctx.beginPath();
      ctx.moveTo(-size * 0.3, size * 0.16);
      ctx.lineTo(-size * 0.18, -size * 0.68);
      ctx.lineTo(size * 0.18, -size * 0.68);
      ctx.lineTo(size * 0.3, size * 0.16);
      ctx.closePath();
      ctx.fill();

      // Balcons végétalisés en spirale
      ctx.fillStyle = '#40916C';
      ctx.beginPath();
      ctx.ellipse(-size * 0.14, -size * 0.1, size * 0.24, size * 0.11, 0.2, 0, Math.PI * 2);
      ctx.ellipse(size * 0.15, -size * 0.32, size * 0.22, size * 0.1, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Toit cuivré / or
      ctx.fillStyle = '#E9A825';
      ctx.beginPath();
      ctx.moveTo(-size * 0.23, -size * 0.66);
      ctx.lineTo(0, -size * 0.9);
      ctx.lineTo(size * 0.23, -size * 0.66);
      ctx.closePath();
      ctx.fill();

      // Moulin à voiles de lin en rotation fluide
      ctx.save();
      ctx.translate(0, -size * 0.58);
      ctx.rotate(time * 1.35);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = '#B67B14';
        ctx.lineWidth = Math.max(1.4, size * 0.04);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -size * 0.44);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 251, 240, 0.92)';
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.1);
        ctx.lineTo(size * 0.16, -size * 0.38);
        ctx.lineTo(0, -size * 0.44);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'flora_5': {
      // Arbre-Monde Solaire : tronc sculpté entrelacé d'anneaux dorés en lévitation + canopée majestueuse
      const pulse = Math.sin(time * 2) * size * 0.03;

      // Halo solaire arrière
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.65)';
      ctx.lineWidth = Math.max(1.8, size * 0.055);
      ctx.beginPath();
      ctx.arc(0, -size * 0.56, size * 0.48 + pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Tronc banyan
      ctx.fillStyle = '#9C6644';
      ctx.beginPath();
      ctx.moveTo(-size * 0.28, size * 0.18);
      ctx.quadraticCurveTo(-size * 0.1, -size * 0.15, -size * 0.14, -size * 0.45);
      ctx.lineTo(size * 0.14, -size * 0.45);
      ctx.quadraticCurveTo(size * 0.1, -size * 0.15, size * 0.28, size * 0.18);
      ctx.closePath();
      ctx.fill();

      // Couronnes de feuillage luxuriant
      const crowns = [
        { x: -size * 0.28, y: -size * 0.48, r: size * 0.28, c: '#2D6A4F' },
        { x: size * 0.28, y: -size * 0.48, r: size * 0.28, c: '#2D6A4F' },
        { x: 0, y: -size * 0.66, r: size * 0.35, c: '#40916C' },
        { x: 0, y: -size * 0.52, r: size * 0.28, c: '#52B788' }
      ];
      for (const c of crowns) {
        ctx.fillStyle = c.c;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Anneau astrolabe doré inclinée
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = Math.max(2, size * 0.06);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.56, size * 0.54, size * 0.16, -0.22, 0, Math.PI * 2);
      ctx.stroke();

      // Fruits lumineux
      const orbs = [
        [-size * 0.22, -size * 0.52],
        [size * 0.2, -size * 0.46],
        [0, -size * 0.78]
      ];
      ctx.fillStyle = '#FFE66D';
      for (const [ox, oy] of orbs) {
        ctx.beginPath();
        ctx.arc(ox, oy, size * 0.065, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'flora_6': {
      // Citadelle d'Héliopolis : sanctuaire ultime suspendu avec dôme d'or, cascades et couronne radiale
      ctx.save();
      ctx.translate(0, -size * 0.65);
      ctx.rotate(time * 0.5);
      ctx.strokeStyle = 'rgba(255, 214, 102, 0.8)';
      ctx.lineWidth = Math.max(1.8, size * 0.05);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(size * 0.36, 0);
        ctx.lineTo(size * 0.54, 0);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#52B788';
      ctx.beginPath();
      ctx.ellipse(0, size * 0.05, size * 0.5, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      const citGrad = ctx.createLinearGradient(0, -size * 0.95, 0, size * 0.1);
      citGrad.addColorStop(0, '#FFF3B0');
      citGrad.addColorStop(0.5, '#E9A825');
      citGrad.addColorStop(1, '#56CFE1');
      ctx.fillStyle = citGrad;
      ctx.beginPath();
      ctx.moveTo(-size * 0.36, size * 0.06);
      ctx.lineTo(-size * 0.2, -size * 0.72);
      ctx.lineTo(0, -size * 0.98);
      ctx.lineTo(size * 0.2, -size * 0.72);
      ctx.lineTo(size * 0.36, size * 0.06);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'water_1': {
      // Goutte de Rosée pure sur feuille de lotus
      const bob = Math.sin(time * 3 + cx * 0.02) * size * 0.03;

      ctx.fillStyle = '#52B788';
      ctx.beginPath();
      ctx.ellipse(0, size * 0.1, size * 0.4, size * 0.18, 0, 0.2, Math.PI * 1.9);
      ctx.lineTo(0, size * 0.1);
      ctx.closePath();
      ctx.fill();

      const dropGrad = ctx.createRadialGradient(
        -size * 0.08,
        -size * 0.24 + bob,
        size * 0.04,
        0,
        -size * 0.14 + bob,
        size * 0.32
      );
      dropGrad.addColorStop(0, '#CAF0F8');
      dropGrad.addColorStop(0.55, '#48CAE4');
      dropGrad.addColorStop(1, '#0077B6');

      ctx.fillStyle = dropGrad;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.52 + bob);
      ctx.bezierCurveTo(
        size * 0.34,
        -size * 0.18 + bob,
        size * 0.28,
        size * 0.14 + bob,
        0,
        size * 0.14 + bob
      );
      ctx.bezierCurveTo(
        -size * 0.28,
        size * 0.14 + bob,
        -size * 0.34,
        -size * 0.18 + bob,
        0,
        -size * 0.52 + bob
      );
      ctx.fill();

      // Reflet spéculaire
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-size * 0.09, -size * 0.2 + bob, size * 0.055, size * 0.11, 0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'water_2':
    case 'water_3': {
      // Bassin Cristallin / Source Céleste avec nénuphar, fleur de lotus et ondes concentriques
      const isSource = tileId === 'water_3';
      const ripple = (time * 0.65) % 1;

      // Margelle en pierre claire
      ctx.fillStyle = isSource ? '#FFD166' : '#E6CCB2';
      ctx.beginPath();
      ctx.ellipse(0, size * 0.04, size * 0.54, size * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      const waterGrad = ctx.createRadialGradient(0, size * 0.02, size * 0.05, 0, size * 0.04, size * 0.46);
      waterGrad.addColorStop(0, '#90E0EF');
      waterGrad.addColorStop(0.65, '#00B4D8');
      waterGrad.addColorStop(1, '#0077B6');
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(0, size * 0.04, size * 0.45, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Onde animée
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.75 * (1 - ripple)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, size * 0.04, size * 0.38 * ripple, size * 0.18 * ripple, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (isSource) {
        // Jet cristallin central pour la Source Céleste
        ctx.fillStyle = 'rgba(202, 240, 248, 0.9)';
        ctx.beginPath();
        ctx.moveTo(-size * 0.12, size * 0.02);
        ctx.quadraticCurveTo(0, -size * 0.72, size * 0.12, size * 0.02);
        ctx.closePath();
        ctx.fill();
      }

      // Fleur de lotus rose/corail
      ctx.fillStyle = '#FF8FA3';
      ctx.beginPath();
      ctx.arc(size * 0.16, -size * 0.03, size * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF0F3';
      ctx.beginPath();
      ctx.arc(size * 0.16, -size * 0.05, size * 0.055, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'solar_1': {
      // Prisme Solaire : cristal photovoltaïque ambré à facettes sur trépied de laiton
      const hover = Math.sin(time * 2.8) * size * 0.04;

      // Socle laiton
      ctx.strokeStyle = '#B67B14';
      ctx.lineWidth = Math.max(2, size * 0.06);
      ctx.beginPath();
      ctx.moveTo(-size * 0.26, size * 0.16);
      ctx.lineTo(0, -size * 0.05);
      ctx.lineTo(size * 0.26, size * 0.16);
      ctx.stroke();

      // Cristal losange facetté
      ctx.fillStyle = '#F4A261';
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.62 + hover);
      ctx.lineTo(size * 0.28, -size * 0.24 + hover);
      ctx.lineTo(0, size * 0.08 + hover);
      ctx.lineTo(-size * 0.28, -size * 0.24 + hover);
      ctx.closePath();
      ctx.fill();

      // Facette lumineuse gauche
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.62 + hover);
      ctx.lineTo(0, size * 0.08 + hover);
      ctx.lineTo(-size * 0.28, -size * 0.24 + hover);
      ctx.closePath();
      ctx.fill();

      // Éclat supérieur
      ctx.fillStyle = '#FFFDF0';
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.62 + hover);
      ctx.lineTo(size * 0.11, -size * 0.28 + hover);
      ctx.lineTo(-size * 0.12, -size * 0.28 + hover);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'solar_2':
    case 'solar_3': {
      // Arche Héliostat / Cœur Hélios en vitrail solaire
      const isCore = tileId === 'solar_3';
      const glow = 0.8 + 0.2 * Math.sin(time * 3.2);

      // Arche dorée
      ctx.strokeStyle = '#E9A825';
      ctx.lineWidth = Math.max(3, size * 0.11);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, size * 0.06, size * 0.42, Math.PI, 0);
      ctx.stroke();

      // Vitraux colorés rayonnants dans l'arche
      const glassGrad = ctx.createLinearGradient(-size * 0.35, -size * 0.4, size * 0.35, size * 0.06);
      glassGrad.addColorStop(0, '#FFD166');
      glassGrad.addColorStop(0.5, '#F4A261');
      glassGrad.addColorStop(1, '#48CAE4');
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.arc(0, size * 0.06, size * 0.34, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      // Orbe solaire en lévitation au centre
      ctx.fillStyle = `rgba(255, 243, 176, ${glow})`;
      ctx.beginPath();
      ctx.arc(0, isCore ? -size * 0.46 : -size * 0.18, isCore ? size * 0.2 : size * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pollinator': {
      // Bourdon Solaire : adorable abeille bio-mécanique dorée aux ailes irisées vibrantes
      const bob = Math.sin(time * 5.2) * size * 0.05;
      const wingFlap = Math.sin(time * 18) * 0.25;

      ctx.save();
      ctx.translate(0, -size * 0.22 + bob);

      // Ailes nacrées
      ctx.fillStyle = 'rgba(202, 240, 248, 0.88)';
      ctx.save();
      ctx.rotate(-0.45 + wingFlap);
      ctx.beginPath();
      ctx.ellipse(-size * 0.22, -size * 0.14, size * 0.22, size * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.rotate(0.45 - wingFlap);
      ctx.beginPath();
      ctx.ellipse(size * 0.22, -size * 0.14, size * 0.22, size * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Corps rebondi ambre & brun velours
      ctx.fillStyle = '#FFB703';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.24, size * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3D2B1F';
      ctx.fillRect(-size * 0.18, -size * 0.05, size * 0.36, size * 0.06);
      ctx.fillRect(-size * 0.14, size * 0.05, size * 0.28, size * 0.05);

      // Halo doré
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.36, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

export class DioramaRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.hexSize = 42;
    this.centerX = 0;
    this.centerY = 0;

    this.hoveredHex = null;
    this.currentPreview = null;
    this.isTouchDrag = false;

    // Effets "Juice" (animations magnétiques, particules, textes flottants, ondes, secousse douce)
    this.tileScales = new Map(); // key -> { scale, vy }
    this.swoops = []; // { fromX, fromY, toX, toY, tileId, progress, duration }
    this.beams = []; // { x1, y1, x2, y2, kind, life, maxLife }
    this.ripples = []; // { x, y, color, radius, maxRadius, life, maxLife }
    this.particles = [];
    this.floatingTexts = [];
    this.shakeAmount = 0;

    this.clouds = [
      { x: 0.15, y: 0.16, scale: 1.05, speed: 0.008, layer: 'back' },
      { x: 0.72, y: 0.24, scale: 0.85, speed: 0.006, layer: 'back' },
      { x: 0.42, y: 0.82, scale: 0.95, speed: 0.011, layer: 'front' },
      { x: 0.88, y: 0.76, scale: 0.7, speed: 0.009, layer: 'front' }
    ];

    this.ambientSpores = Array.from({ length: 18 }, (_, idx) => ({
      x: (idx * 0.173) % 1,
      y: (idx * 0.291) % 1,
      size: 1.5 + (idx % 3) * 1.1,
      phase: idx * 0.9
    }));

    this.reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  }

  get prefersReducedMotion() {
    return Boolean(this.reducedMotionQuery?.matches);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = Math.max(280, rect.width);
    this.height = Math.max(280, rect.height);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    // Mesure l'espace libre réel entre l'en-tête HUD et la barre d'action du pouce
    const topHudEl = document.querySelector('.top-hud');
    const relicsEl = document.querySelector('.relics-strip');
    const bottomDockEl = document.querySelector('.bottom-dock');

    const topInset =
      (topHudEl ? topHudEl.getBoundingClientRect().height : 110) +
      (relicsEl ? Math.max(22, relicsEl.getBoundingClientRect().height) : 22);
    const bottomInset = bottomDockEl ? bottomDockEl.getBoundingClientRect().height : 92;
    const usableHeight = Math.max(220, this.height - topInset - bottomInset);

    // Calcule la taille optimale d'un hexagone pour que l'île de rayon 2 et son soubassement tiennent parfaitement
    const maxHexByWidth = this.width / (Math.sqrt(3) * 5.25);
    const maxHexByHeight = usableHeight / (1.5 * 5.25 * ISO_SQUASH_Y + 2.15);
    this.hexSize = Math.max(26, Math.min(58, Math.min(maxHexByWidth, maxHexByHeight)));

    this.centerX = this.width * 0.5;
    this.centerY = topInset + usableHeight * 0.42;
  }

  screenToHex(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    return pixelToHex(px, py, this.hexSize, this.centerX, this.centerY, ISO_SQUASH_Y);
  }

  hexCenter(q, r) {
    return hexToPixel(q, r, this.hexSize, this.centerX, this.centerY, ISO_SQUASH_Y);
  }

  triggerEvents(events) {
    const reduced = this.prefersReducedMotion;

    for (const ev of events) {
      if (ev.type === 'place') {
        const pos = this.hexCenter(ev.q, ev.r);
        this.tileScales.set(ev.key, { scale: 0.45, vy: 5.5 });
        this.spawnParticles(pos.x, pos.y - 6, '#95D5B2', reduced ? 4 : 9);
        if (ev.points >= 45) {
          this.addFloatingText(pos.x, pos.y - this.hexSize * 0.7, `+${ev.points}`, '#FAF4E6');
        }
      } else if (ev.type === 'synergy_beam') {
        const from = parseHexKey(ev.fromKey);
        const to = parseHexKey(ev.toKey);
        const p1 = this.hexCenter(from.q, from.r);
        const p2 = this.hexCenter(to.q, to.r);
        this.beams.push({
          x1: p1.x,
          y1: p1.y - 10,
          x2: p2.x,
          y2: p2.y - 10,
          kind: ev.beamKind,
          life: 0,
          maxLife: 0.55
        });
      } else if (ev.type === 'merge') {
        const dest = this.hexCenter(ev.q, ev.r);
        this.tileScales.set(ev.key, { scale: 0.3, vy: 7.2 });

        for (const src of ev.sources) {
          const sPos = this.hexCenter(src.q, src.r);
          this.swoops.push({
            fromX: sPos.x,
            fromY: sPos.y,
            toX: dest.x,
            toY: dest.y,
            tileId: ev.fromTile,
            progress: 0,
            duration: 0.28
          });
        }

        const ringColor = ev.cascadeStep >= 2 ? '#FFD166' : '#74C69D';
        this.ripples.push({
          x: dest.x,
          y: dest.y,
          color: ringColor,
          radius: this.hexSize * 0.3,
          maxRadius: this.hexSize * (1.7 + ev.cascadeStep * 0.35),
          life: 0,
          maxLife: 0.55
        });

        this.spawnParticles(
          dest.x,
          dest.y - 12,
          ev.cascadeStep >= 2 ? '#FFD166' : '#B7E4C7',
          reduced ? 6 : 16 + ev.cascadeStep * 6
        );

        const label =
          ev.cascadeStep >= 2
            ? `CASCADE ×${ev.cascadeStep} ! +${ev.points}`
            : `+${ev.points} ${TILES[ev.toTile].shortName}`;
        this.addFloatingText(
          dest.x,
          dest.y - this.hexSize * (0.95 + (ev.cascadeStep - 1) * 0.42),
          label,
          ev.cascadeStep >= 2 ? '#FFE66D' : '#FFFFFF',
          ev.cascadeStep >= 2 ? 1.22 : 1.05
        );

        if (!reduced) {
          this.shakeAmount = Math.min(8, 2.5 + ev.cascadeStep * 2);
        }
      } else if (ev.type === 'purify' || ev.type === 'sunbeam_strike') {
        const pos = this.hexCenter(ev.q, ev.r);
        this.tileScales.set(ev.key, { scale: 0.32, vy: 7.5 });
        this.ripples.push({
          x: pos.x,
          y: pos.y,
          color: '#FFD166',
          radius: this.hexSize * 0.2,
          maxRadius: this.hexSize * 2.1,
          life: 0,
          maxLife: 0.65
        });
        this.spawnParticles(pos.x, pos.y - 14, '#FFE66D', reduced ? 6 : 22);
        this.addFloatingText(
          pos.x,
          pos.y - this.hexSize * 1.1,
          ev.type === 'sunbeam_strike' ? `★ RAYON D'OR +${ev.points}` : `✦ PURIFIÉ +${ev.points}`,
          '#FFE66D',
          1.18
        );
        if (!reduced && ev.type === 'sunbeam_strike') {
          this.shakeAmount = 5;
        }
      } else if (ev.type === 'tier_up') {
        this.addFloatingText(
          this.centerX,
          this.centerY - this.hexSize * 2.8,
          `★ PALIER ${ev.level} : ${ev.title.toUpperCase()}`,
          '#FFE66D',
          1.25
        );
      }
    }
  }

  spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 35 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 2.5 + Math.random() * 4,
        color,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35
      });
    }
  }

  addFloatingText(x, y, text, color = '#FFFFFF', scale = 1) {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      scale,
      life: 0,
      maxLife: 1.25
    });
  }

  update(dt) {
    const clampedDt = Math.min(0.05, dt);

    if (!this.prefersReducedMotion) {
      for (const cloud of this.clouds) {
        cloud.x = (cloud.x + cloud.speed * clampedDt) % 1.25;
      }
    }

    if (this.shakeAmount > 0.05) {
      this.shakeAmount *= Math.pow(0.001, clampedDt);
    } else {
      this.shakeAmount = 0;
    }

    for (const [key, anim] of this.tileScales.entries()) {
      const force = (1 - anim.scale) * 48;
      anim.vy = (anim.vy + force * clampedDt) * 0.78;
      anim.scale += anim.vy * clampedDt;
      if (Math.abs(1 - anim.scale) < 0.006 && Math.abs(anim.vy) < 0.02) {
        this.tileScales.delete(key);
      }
    }

    this.swoops = this.swoops.filter((s) => {
      s.progress += clampedDt / s.duration;
      return s.progress < 1;
    });

    this.beams = this.beams.filter((b) => {
      b.life += clampedDt;
      return b.life < b.maxLife;
    });

    this.ripples = this.ripples.filter((r) => {
      r.life += clampedDt;
      return r.life < r.maxLife;
    });

    this.particles = this.particles.filter((p) => {
      p.life += clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vy += 110 * clampedDt;
      return p.life < p.maxLife;
    });

    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.life += clampedDt;
      ft.y -= 28 * clampedDt;
      return ft.life < ft.maxLife;
    });
  }

  render(state, timeSec) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const atm = ATMOSPHERES[state.atmosphere] || ATMOSPHERES.dawn;

    // 1. Ciel atmosphérique Solarpunk
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    skyGrad.addColorStop(0, atm.skyTop);
    skyGrad.addColorStop(0.52, atm.skyMid);
    skyGrad.addColorStop(1, atm.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Astrolabe solaire & rayons obliques doux
    this.drawSunAndAstrolabe(ctx, atm, timeSec);
    this.drawClouds(ctx, atm, 'back');

    // Légère lévitation respirante de l'île entière
    const islandFloatY = this.prefersReducedMotion ? 0 : Math.sin(timeSec * 1.3) * 3.5;
    const shakeX = this.shakeAmount ? (Math.random() - 0.5) * this.shakeAmount * 2 : 0;
    const shakeY = this.shakeAmount ? (Math.random() - 0.5) * this.shakeAmount * 2 : 0;

    ctx.save();
    ctx.translate(shakeX, islandFloatY + shakeY);

    // 3. Racines suspendues, soubassement rocheux & cascades sous l'île
    this.drawIslandUnderbelly(ctx, state, timeSec);

    // 4. Plateau hexagonal 3D trié de l'arrière vers l'avant
    const cliffDepth = this.hexSize * 0.34;
    const mergeHighlightKeys = new Set(
      (this.currentPreview?.mergeCluster || []).map((c) => c.key)
    );

    for (const cell of state.cells) {
      const pos = this.hexCenter(cell.q, cell.r);
      const tileId = state.board.get(cell.key);
      const isHovered =
        this.hoveredHex && this.hoveredHex.q === cell.q && this.hoveredHex.r === cell.r;
      const isMergeSource = mergeHighlightKeys.has(cell.key);

      // Détermine si une plante voisine fait verdir la terre cuite vide
      let neighborGreenery = 0;
      if (!tileId) {
        for (const n of getNeighbors(cell.q, cell.r, GRID_RADIUS)) {
          const nt = state.board.get(n.key);
          if (nt && (TILES[nt]?.family === 'flora' || TILES[nt]?.family === 'water')) {
            neighborGreenery += 1;
          }
        }
      }

      this.drawExtrudedHexCell(
        ctx,
        pos.x,
        pos.y,
        this.hexSize * 0.96,
        cliffDepth,
        tileId,
        neighborGreenery,
        isHovered,
        isMergeSource,
        state.sunbeamActive,
        timeSec
      );
    }

    // 5. Illustrations 3D des tuiles (séparées après les socles par rangée ou avec rebond)
    for (const cell of state.cells) {
      const tileId = state.board.get(cell.key);
      if (!tileId) continue;
      const pos = this.hexCenter(cell.q, cell.r);
      const anim = this.tileScales.get(cell.key);
      const sc = anim ? anim.scale : 1;

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.scale(sc, sc);
      drawTileIllustration(ctx, tileId, 0, 0, this.hexSize * 0.88, timeSec);

      // Petit médaillon de rang lisible (accessibilité : ne dépend pas uniquement de la couleur)
      const def = TILES[tileId];
      if (def?.roman) {
        this.drawTierPip(ctx, 0, this.hexSize * 0.44, def.roman, def.family);
      }
      ctx.restore();
    }

    // 6. Trajectoires magnétiques des tuiles fusionnées (Swoops)
    for (const s of this.swoops) {
      const t = 1 - Math.pow(1 - s.progress, 3);
      const curX = s.fromX + (s.toX - s.fromX) * t;
      const curY = s.fromY + (s.toY - s.fromY) * t - Math.sin(s.progress * Math.PI) * 26;
      ctx.save();
      ctx.globalAlpha = 1 - s.progress * 0.65;
      const shrink = 1 - s.progress * 0.35;
      ctx.translate(curX, curY);
      ctx.scale(shrink, shrink);
      drawTileIllustration(ctx, s.tileId, 0, 0, this.hexSize * 0.8, timeSec);
      ctx.restore();
    }

    // 7. Aperçu fantôme + arcs dorés de fusion/synergie avant de lâcher le doigt
    if (this.hoveredHex && this.currentPreview?.valid) {
      this.drawPreviewOverlay(ctx, state, timeSec);
    }

    // 8. Ondes, faisceaux de synergie, particules et scores flottants
    this.drawEffects(ctx);

    ctx.restore(); // fin translation île

    // 9. Brume avant et pollens dorés flottants
    this.drawClouds(ctx, atm, 'front');
    this.drawAmbientSpores(ctx, state.atmosphere, timeSec);

    ctx.restore();
  }

  drawSunAndAstrolabe(ctx, atm, timeSec) {
    const sunX = this.width * 0.78;
    const sunY = this.height * 0.14;
    const sunR = Math.min(this.width, this.height) * 0.16;

    const sunGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR * 1.8);
    sunGrad.addColorStop(0, atm.sunColor);
    sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Anneau géométrique Art-Nouveau discret dans le ciel
    ctx.save();
    ctx.translate(sunX, sunY);
    if (!this.prefersReducedMotion) {
      ctx.rotate(timeSec * 0.05);
    }
    ctx.strokeStyle = 'rgba(233, 168, 37, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, sunR * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Rayons de soleil obliques
    ctx.save();
    ctx.fillStyle = atm.rayColor;
    ctx.beginPath();
    ctx.moveTo(sunX - sunR, 0);
    ctx.lineTo(sunX + sunR * 0.7, 0);
    ctx.lineTo(this.width * 0.28, this.height);
    ctx.lineTo(this.width * 0.04, this.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawClouds(ctx, atm, layer) {
    ctx.save();
    ctx.fillStyle = atm.cloudColor;
    for (const c of this.clouds) {
      if (c.layer !== layer) continue;
      const cx = (c.x - 0.12) * this.width;
      const cy = c.y * this.height;
      const r = 28 * c.scale;

      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(cx + r * 0.9, cy - r * 0.45, r * 0.95, Math.PI, Math.PI * 2);
      ctx.arc(cx + r * 1.9, cy - r * 0.15, r * 0.8, Math.PI * 1.1, Math.PI * 2);
      ctx.arc(cx + r * 2.4, cy + r * 0.2, r * 0.8, Math.PI * 1.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawIslandUnderbelly(ctx, state, timeSec) {
    // Ombre douce dans la brume sous l'île
    const shadowGrad = ctx.createRadialGradient(
      this.centerX,
      this.centerY + this.hexSize * 3.1,
      this.hexSize * 0.4,
      this.centerX,
      this.centerY + this.hexSize * 3.1,
      this.hexSize * 3.8
    );
    shadowGrad.addColorStop(0, 'rgba(27, 48, 34, 0.22)');
    shadowGrad.addColorStop(1, 'rgba(27, 48, 34, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(
      this.centerX,
      this.centerY + this.hexSize * 3.2,
      this.hexSize * 3.6,
      this.hexSize * 1.1,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Cône rocheux suspendu en terre cuite sculptée (visible sous le plateau avant)
    const rockGrad = ctx.createLinearGradient(
      this.centerX,
      this.centerY + this.hexSize * 1.6,
      this.centerX,
      this.centerY + this.hexSize * 4.55
    );
    rockGrad.addColorStop(0, '#B5654B');
    rockGrad.addColorStop(0.55, '#8D4B38');
    rockGrad.addColorStop(1, '#5C3328');

    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(this.centerX - this.hexSize * 3.55, this.centerY + this.hexSize * 1.1);
    ctx.lineTo(this.centerX - this.hexSize * 2.15, this.centerY + this.hexSize * 3.35);
    ctx.lineTo(this.centerX - this.hexSize * 1.15, this.centerY + this.hexSize * 2.85);
    ctx.lineTo(this.centerX - this.hexSize * 0.15, this.centerY + this.hexSize * 4.45);
    ctx.lineTo(this.centerX + this.hexSize * 0.75, this.centerY + this.hexSize * 3.45);
    ctx.lineTo(this.centerX + this.hexSize * 1.75, this.centerY + this.hexSize * 3.9);
    ctx.lineTo(this.centerX + this.hexSize * 3.55, this.centerY + this.hexSize * 1.1);
    ctx.closePath();
    ctx.fill();

    // Lianes fleuries pendantes sous l'île
    ctx.strokeStyle = '#40916C';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    const vines = [-2.2, -1.05, -0.15, 0.95, 2.05];
    vines.forEach((vxFactor, idx) => {
      const startX = this.centerX + this.hexSize * vxFactor;
      const startY = this.centerY + this.hexSize * (2.55 + (idx % 2) * 0.45);
      const len = this.hexSize * (1.05 + (idx % 3) * 0.42);
      const sway = this.prefersReducedMotion ? 0 : Math.sin(timeSec * 1.8 + idx) * 6;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(startX + sway * 0.5, startY + len * 0.5, startX + sway, startY + len);
      ctx.stroke();

      // Petite fleur dorée au bout de la liane
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(startX + sway, startY + len, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cascades suspendues si un Bassin ou une Source est au bord avant de l'île
    for (const cell of state.cells) {
      if (cell.r >= 1) {
        const tId = state.board.get(cell.key);
        if (tId === 'water_2' || tId === 'water_3') {
          const pos = this.hexCenter(cell.q, cell.r);
          const flowOffset = (timeSec * 40) % 14;
          const fallGrad = ctx.createLinearGradient(
            pos.x,
            pos.y + this.hexSize * 0.3,
            pos.x,
            pos.y + this.hexSize * 2.2
          );
          fallGrad.addColorStop(0, 'rgba(72, 202, 228, 0.85)');
          fallGrad.addColorStop(1, 'rgba(202, 240, 248, 0)');
          ctx.fillStyle = fallGrad;
          ctx.fillRect(pos.x - 5, pos.y + this.hexSize * 0.3, 10, this.hexSize * 1.8);

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y + this.hexSize * 0.35 + flowOffset);
          ctx.lineTo(pos.x, pos.y + this.hexSize * 0.85 + flowOffset);
          ctx.stroke();
        }
      }
    }
  }

  drawExtrudedHexCell(
    ctx,
    cx,
    cy,
    size,
    depth,
    tileId,
    neighborGreenery,
    isHovered,
    isMergeSource,
    sunbeamActive,
    timeSec
  ) {
    const verts = getHexVertices(cx, cy, size, ISO_SQUASH_Y);

    // Jupes 3D avant (faces entre sommets 0->1, 1->2, 2->3)
    const sideColors = ['#B0634A', '#9A523C', '#844330'];
    for (let i = 0; i < 3; i++) {
      const vA = verts[i];
      const vB = verts[i + 1];
      ctx.fillStyle = sideColors[i];
      ctx.beginPath();
      ctx.moveTo(vA.x, vA.y);
      ctx.lineTo(vB.x, vB.y);
      ctx.lineTo(vB.x, vB.y + depth);
      ctx.lineTo(vA.x, vA.y + depth);
      ctx.closePath();
      ctx.fill();
    }

    // Couleur du plateau supérieur selon le type de terrain
    let topFill = '#F3DFC1';
    let strokeCol = 'rgba(164, 92, 64, 0.35)';

    if (tileId) {
      const fam = TILES[tileId]?.family;
      if (fam === 'flora') {
        topFill = '#B7E4C7';
        strokeCol = '#52B788';
      } else if (fam === 'water') {
        topFill = '#ADE8F4';
        strokeCol = '#0096C7';
      } else if (fam === 'solar' || fam === 'wildcard') {
        topFill = '#FDE4A6';
        strokeCol = '#E9A825';
      } else {
        topFill = '#D8C7B8';
        strokeCol = '#8D7B71';
      }
    } else if (neighborGreenery >= 2) {
      topFill = '#DCEBD2';
      strokeCol = 'rgba(82, 148, 107, 0.4)';
    } else if (neighborGreenery === 1) {
      topFill = '#EAE3C9';
    }

    drawHexPolygon(ctx, cx, cy, size, ISO_SQUASH_Y);
    ctx.fillStyle = topFill;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inlay géométrique subtil sur les cases vides
    if (!tileId) {
      drawHexPolygon(ctx, cx, cy, size * 0.68, ISO_SQUASH_Y);
      ctx.strokeStyle = 'rgba(182, 123, 20, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Mise en valeur dorée en mode Rayon d'Or sur toutes les cibles éligibles
    if (sunbeamActive && tileId && (tileId === 'rock' || TILES[tileId]?.evolvesTo)) {
      const pulse = 0.45 + 0.35 * Math.sin(timeSec * 5);
      drawHexPolygon(ctx, cx, cy, size * 0.92, ISO_SQUASH_Y);
      ctx.strokeStyle = `rgba(255, 209, 102, ${pulse})`;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    // Halo pulsant si cette tuile va fusionner avec la case survolée
    if (isMergeSource) {
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 7);
      drawHexPolygon(ctx, cx, cy, size * 0.94, ISO_SQUASH_Y);
      ctx.strokeStyle = `rgba(255, 214, 70, ${pulse})`;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }

    if (isHovered) {
      drawHexPolygon(ctx, cx, cy, size * 0.96, ISO_SQUASH_Y);
      ctx.fillStyle = 'rgba(255, 248, 220, 0.28)';
      ctx.fill();
      ctx.strokeStyle = '#E9A825';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  drawTierPip(ctx, x, y, label, family) {
    const bgMap = {
      flora: '#1B4332',
      water: '#023E8A',
      solar: '#7F4F24',
      wildcard: '#7F4F24'
    };
    ctx.save();
    ctx.fillStyle = bgMap[family] || '#2B2D42';
    ctx.beginPath();
    ctx.roundRect(x - 11, y - 7, 22, 14, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 236, 179, 0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#FFFDF7';
    ctx.font = '700 9.5px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
  }

  drawPreviewOverlay(ctx, state, timeSec) {
    const { q, r } = this.hoveredHex;
    const targetPos = this.hexCenter(q, r);
    const prev = this.currentPreview;

    // Dessine les arcs dorés depuis les tuiles qui vont fusionner
    for (const src of prev.mergeCluster) {
      const sPos = this.hexCenter(src.q, src.r);
      ctx.save();
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -timeSec * 28;
      ctx.beginPath();
      ctx.moveTo(sPos.x, sPos.y - 8);
      ctx.quadraticCurveTo(
        (sPos.x + targetPos.x) * 0.5,
        Math.min(sPos.y, targetPos.y) - 26,
        targetPos.x,
        targetPos.y - 8
      );
      ctx.stroke();
      ctx.restore();
    }

    // Dessine les liens de synergie (eau / prisme / pollinisateur)
    for (const link of prev.synergyLinks) {
      const to = parseHexKey(link.toKey);
      const toPos = this.hexCenter(to.q, to.r);
      ctx.save();
      ctx.strokeStyle = link.type === 'water' ? '#48CAE4' : '#FFD166';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(targetPos.x, targetPos.y - 6);
      ctx.lineTo(toPos.x, toPos.y - 6);
      ctx.stroke();
      ctx.restore();
    }

    // Fantôme de la tuile résultante
    ctx.save();
    ctx.globalAlpha = 0.78;
    drawTileIllustration(ctx, prev.resultTile, targetPos.x, targetPos.y - 3, this.hexSize * 0.88, timeSec);
    ctx.restore();

    // Étiquette flottante rehaussée (au-dessus du pouce sur mobile !)
    const liftY = this.isTouchDrag ? this.hexSize * 1.85 : this.hexSize * 1.35;
    let badgeText = `+${prev.estimatedScore}`;
    if (prev.isSunbeam) {
      badgeText = `★ → ${TILES[prev.resultTile].shortName} (+${prev.estimatedScore})`;
    } else if (prev.cascadeCount >= 2) {
      badgeText = `★★ CASCADE ×${prev.cascadeCount} → ${TILES[prev.resultTile].shortName}`;
    } else if (prev.cascadeCount === 1) {
      badgeText = `✦ FUSION → ${TILES[prev.resultTile].shortName}`;
    } else if (prev.synergyLinks.length > 0) {
      badgeText = `✦ SYNERGIE +${prev.estimatedScore}`;
    }

    ctx.save();
    ctx.font = '700 12px system-ui, -apple-system, sans-serif';
    const textW = ctx.measureText(badgeText).width;
    const pillW = textW + 20;
    const pillH = 24;
    const pillX = Math.max(8, Math.min(this.width - pillW - 8, targetPos.x - pillW * 0.5));
    const pillY = Math.max(10, targetPos.y - liftY - pillH * 0.5);

    ctx.fillStyle = 'rgba(27, 48, 34, 0.9)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 12);
    ctx.fill();
    ctx.strokeStyle = '#FFD166';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#FFFDF7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, pillX + pillW * 0.5, pillY + pillH * 0.5 + 0.5);
    ctx.restore();
  }

  drawEffects(ctx) {
    for (const r of this.ripples) {
      const p = r.life / r.maxLife;
      const curR = r.radius + (r.maxRadius - r.radius) * (1 - Math.pow(1 - p, 2));
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - p;
      ctx.lineWidth = 3 * (1 - p) + 1;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, curR, curR * ISO_SQUASH_Y, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const b of this.beams) {
      const p = b.life / b.maxLife;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = b.kind === 'water' ? '#48CAE4' : '#FFD166';
      ctx.lineWidth = 4 * (1 - p) + 1;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of this.particles) {
      const p = pt.life / pt.maxLife;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1 - p * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ft of this.floatingTexts) {
      const p = ft.life / ft.maxLife;
      ctx.save();
      ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
      ctx.font = `800 ${Math.round(15 * ft.scale)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(20, 38, 28, 0.85)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  drawAmbientSpores(ctx, atmosphere, timeSec) {
    const isBiolum = atmosphere === 'biolum' || atmosphere === 'dusk';
    ctx.save();
    for (const sp of this.ambientSpores) {
      const driftX = ((sp.x + (this.prefersReducedMotion ? 0 : timeSec * 0.012)) % 1) * this.width;
      const driftY =
        sp.y * this.height +
        (this.prefersReducedMotion ? 0 : Math.sin(timeSec * 1.4 + sp.phase) * 10);
      const alpha = 0.25 + 0.25 * Math.sin(timeSec * 2 + sp.phase);
      ctx.fillStyle = isBiolum
        ? `rgba(111, 255, 233, ${alpha + 0.15})`
        : `rgba(255, 240, 178, ${alpha})`;
      ctx.beginPath();
      ctx.arc(driftX, driftY, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
