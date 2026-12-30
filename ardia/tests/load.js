// 画面のない Node で、データと規則だけを読み込む（sim・strategy・validate 用）
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'js');
vm.runInThisContext(['data', 'core', 'chapters', 'gaiden', 'pairs'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8').replace("'use strict';", '')).join('\n').replace(/^const (D|CH|U|S) /gm, 'var $1 '));
