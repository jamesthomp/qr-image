"use strict";

function SVG(matrix, margin, size) {
  var N = matrix.length;
  var stride = N + 2;
  var filled = new Uint8Array(stride * stride);

  var X = N + 2 * margin;
  var parts = ['<svg xmlns="http://www.w3.org/2000/svg" '];
  if (size > 0) {
    var XY = X * size;
    parts.push('width="' + XY + '" height="' + XY + '" ');
  }
  parts.push('viewBox="0 0 ' + X + " " + X + '"><path d="');

  for (var row = 0; row < N; row++) {
    for (var col = 0; col < N; col++) {
      if (filled[(row + 1) * stride + col + 1]) continue;
      filled[(row + 1) * stride + col + 1] = 1;
      if (isDark(row, col)) {
        if (!isDark(row - 1, col)) {
          parts.push(plot(row, col, "right"));
        }
      } else {
        if (isDark(row, col - 1)) {
          parts.push(plot(row, col, "down"));
        }
      }
    }
  }

  parts.push('"/></svg>');
  return parts.join("");

  function isDark(row, col) {
    if (row < 0 || col < 0 || row >= N || col >= N) return false;
    return !!matrix[row][col];
  }

  function plot(row0, col0, dir) {
    filled[(row0 + 1) * stride + col0 + 1] = 1;
    var res = "M" + (col0 + margin) + " " + (row0 + margin);
    var row = row0;
    var col = col0;
    var len = 0;
    do {
      switch (dir) {
        case "right":
          filled[(row + 1) * stride + col + 1] = 1;
          if (isDark(row, col)) {
            filled[row * stride + col + 1] = 1;
            if (isDark(row - 1, col)) {
              res += "h" + len;
              len = 0;
              dir = "up";
            } else {
              len++;
              col++;
            }
          } else {
            res += "h" + len;
            len = 0;
            dir = "down";
          }
          break;
        case "left":
          filled[row * stride + col] = 1;
          if (isDark(row - 1, col - 1)) {
            filled[(row + 1) * stride + col] = 1;
            if (isDark(row, col - 1)) {
              res += "h" + -len;
              len = 0;
              dir = "down";
            } else {
              len++;
              col--;
            }
          } else {
            res += "h" + -len;
            len = 0;
            dir = "up";
          }
          break;
        case "down":
          filled[(row + 1) * stride + col] = 1;
          if (isDark(row, col - 1)) {
            filled[(row + 1) * stride + col + 1] = 1;
            if (isDark(row, col)) {
              res += "v" + len;
              len = 0;
              dir = "right";
            } else {
              len++;
              row++;
            }
          } else {
            res += "v" + len;
            len = 0;
            dir = "left";
          }
          break;
        case "up":
          filled[row * stride + col + 1] = 1;
          if (isDark(row - 1, col)) {
            filled[row * stride + col] = 1;
            if (isDark(row - 1, col - 1)) {
              res += "v" + -len;
              len = 0;
              dir = "left";
            } else {
              len++;
              row--;
            }
          } else {
            res += "v" + -len;
            len = 0;
            dir = "right";
          }
          break;
      }
    } while (row != row0 || col != col0);
    return res + "z";
  }
}

module.exports = SVG;
