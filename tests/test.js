#!/usr/bin/env node

var fs = require("fs");
var qr = require("./../");

var text = "https://yadi.sk/d/FuzPeEg-QyaZN?qr";
var ec_level = "Q";

fs.writeFileSync("qr_sync.svg", qr.imageSync(text, { ec_level: ec_level }));
