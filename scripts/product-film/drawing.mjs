const canvas = document.querySelector('canvas');
export const c = canvas.getContext('2d', { alpha: false });
export const dark =
  new URLSearchParams(location.search).get('theme') === 'dark';
export const theme = dark
  ? {
      background: '#1b1b1f',
      chrome: '#202125',
      header: '#24262a',
      panel: '#222428',
      ink: '#f0f3f2',
      muted: '#a4ada9',
      line: '#373a3d',
      track: '#373d3e',
      green: '#79dfbb',
      tab: '#224238',
      shadow: '#080c0bb0',
    }
  : {
      background: '#ffffff',
      chrome: '#fafbf9',
      header: '#f5f7f5',
      panel: '#f7f9f7',
      ink: '#182b26',
      muted: '#5e7069',
      line: '#dce4df',
      track: '#e5ece8',
      green: '#0d7759',
      tab: '#e6f4ee',
      shadow: '#142f222b',
    };

const { ink, line, green } = theme;
export const clamp = (value) => Math.max(0, Math.min(1, value));
export const mix = (from, to, p) => from + (to - from) * p;
export function tween(t, start, end) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}

export function alpha(opacity, draw) {
  if (opacity <= 0) {
    return;
  }
  c.save();
  c.globalAlpha *= clamp(opacity);
  draw();
  c.restore();
}

export function rect(x, y, w, h, radius, fill, stroke) {
  c.beginPath();
  c.roundRect(x, y, Math.max(0, w), Math.max(0, h), radius);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = 1;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

function font(size, weight) {
  c.font = `${weight} ${size}px Geist, -apple-system, Arial, sans-serif`;
}
export function measure(label, size, weight) {
  font(size, weight);
  return c.measureText(label).width;
}
export function text(
  label,
  x,
  y,
  size = 21,
  color = ink,
  weight = 450,
  align = 'left',
) {
  font(size, weight);
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(label, x, y);
}

export function rule(x, y, endX, endY, color = line, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(endX, endY);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

export function dot(x, y, radius, color) {
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

export function floating(x, y, width, height, radius = 12) {
  c.save();
  c.shadowColor = theme.shadow;
  c.shadowBlur = 22;
  c.shadowOffsetY = 7;
  rect(x, y, width, height, radius, theme.background, line);
  c.restore();
}

export function check(x, y, color = green) {
  rule(x, y, x + 5, y + 5, color, 2);
  rule(x + 5, y + 5, x + 14, y - 5, color, 2);
}

export function chevron(x, y, color = theme.muted) {
  rule(x - 4, y - 2, x, y + 2, color, 1.5);
  rule(x, y + 2, x + 4, y - 2, color, 1.5);
}

const pointer = new Path2D('M0 0 L1 25 L8 18 L14 29 L19 26 L13 16 L24 15 Z');
export function cursor(x, y) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#172824';
  c.strokeStyle = '#ffffff';
  c.lineJoin = 'round';
  c.lineWidth = 2;
  c.fill(pointer);
  c.stroke(pointer);
  c.restore();
}

export function bar(x, y, width, progress, color) {
  rect(x, y - 4, width, 8, 4, theme.track);
  rect(x, y - 4, (width * progress) / 100, 8, 4, color);
}

// Reference-style marks use the label color and a lighter secondary tone.
export function icon(x, y, type, size = 22, color = green) {
  const primary = color,
    secondary = color + '66';
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  if (type === 0) {
    // Optical inset balances nine separate marks against the other silhouettes.
    c.translate(2, 2);
    c.scale(20 / 24, 20 / 24);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        rect(
          col * 9,
          row * 9,
          6,
          6,
          1.8,
          (row + col) % 2 === 0 ? primary : secondary,
        );
      }
    }
  }
  if (type === 1) {
    c.fillStyle = secondary;
    c.fill(
      new Path2D(
        'M 10.5 3 Q 10.5 1.5 9 2 C 3.8 3.2 0.5 7.5 0.5 12.5 C 0.5 18.7 5.3 23.5 11.5 23.5 C 16.6 23.5 20.9 20.2 22 15.3 Q 22.4 13.5 20.6 13.5 L 12 13.5 Q 10.5 13.5 10.5 12 Z',
      ),
    );
    c.fillStyle = primary;
    c.fill(
      new Path2D(
        'M 14 0.5 C 19 1.2 22.8 5 23.5 10 Q 23.8 11.5 22.2 11.5 L 14 11.5 Q 12.5 11.5 12.5 10 L 12.5 2 Q 12.5 0.3 14 0.5 Z',
      ),
    );
  }
  if (type === 2) {
    c.beginPath();
    c.moveTo(2, 3);
    c.lineTo(2, 19);
    c.quadraticCurveTo(2, 22, 5, 22);
    c.lineTo(22, 22);
    c.strokeStyle = secondary;
    c.lineWidth = 2.8;
    c.lineCap = 'round';
    c.stroke();
    rect(6.5, 3, 7.5, 3, 1.5, primary);
    rect(9.5, 8.5, 9, 3, 1.5, primary);
    rect(17, 14, 6, 3, 1.5, primary);
  }
  if (type === 3) {
    rect(1, 3, 22, 20, 3, secondary);
    rect(1, 3, 22, 6, 2, primary);
    rect(5, 0, 3, 7, 1.5, primary);
    rect(16, 0, 3, 7, 1.5, primary);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        rect(5 + col * 5.5, 12 + row * 5, 3, 3, 0.8, primary);
      }
    }
  }
  if (type === 4) {
    for (let col = 0; col < 3; col++) {
      rect(col * 8 + 1, 1, 6, 22, 1.5, secondary);
      for (let row = 0; row < 3 - col; row++) {
        rect(col * 8 + 2, 3 + row * 6, 4, 4, 1, primary);
      }
    }
  }
  if (type === 5) {
    rect(1, 1, 22, 6, 1.5, secondary);
    rect(1, 9, 6, 14, 1.5, secondary);
    [
      [9, 9],
      [17, 9],
      [9, 17],
      [17, 17],
    ].forEach(([x, y], i) =>
      rect(x, y, 6, 6, 1.5, i === 3 ? secondary : primary),
    );
  }
  c.restore();
}
