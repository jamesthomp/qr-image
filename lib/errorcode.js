"use strict";

// {{{1 Galois Field Math
var GF256_BASE = 285;

var EXP_TABLE;
var LOG_TABLE;

function initTables() {
  EXP_TABLE = new Uint8Array(512);
  LOG_TABLE = new Uint8Array(256);

  var n = 1;
  for (var i = 0; i < 255; i++) {
    EXP_TABLE[i] = n;
    EXP_TABLE[i + 255] = n;
    LOG_TABLE[n] = i;
    n <<= 1;
    if (n > 255) n ^= GF256_BASE;
  }
  EXP_TABLE[510] = 1;
}

// {{{1 Generator Polynomials
var POLYNOMIALS = [
  [0], // a^0 x^0
  [0, 0], // a^0 x^1 + a^0 x^0
  [0, 25, 1], // a^0 x^2 + a^25 x^1 + a^1 x^0
  // and so on...
];

function generatorPolynomial(num) {
  if (POLYNOMIALS[num]) {
    return POLYNOMIALS[num];
  }
  var prev = generatorPolynomial(num - 1);
  var res = [];

  res[0] = prev[0];
  for (var i = 1; i <= num; i++) {
    res[i] = LOG_TABLE[EXP_TABLE[prev[i]] ^ EXP_TABLE[prev[i - 1] + num - 1]];
  }
  POLYNOMIALS[num] = res;
  return res;
}

// {{{1 export functions
module.exports = function calculate_ec(msg, ec_len) {
  if (!EXP_TABLE) initTables();

  var dataLen = msg.length;
  var res = new Uint8Array(dataLen + ec_len);
  res.set(msg);

  var poly = generatorPolynomial(ec_len);

  for (var i = 0; i < dataLen; i++) {
    var lead = res[i];
    if (!lead) continue;
    var log_k = LOG_TABLE[lead];
    for (var j = 1; j <= ec_len; j++) {
      res[i + j] ^= EXP_TABLE[poly[j] + log_k];
    }
  }
  return res.subarray(dataLen);
};
