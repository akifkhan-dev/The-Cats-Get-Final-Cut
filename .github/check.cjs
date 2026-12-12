const fs = require('node:fs')
const assert = require('node:assert/strict')
const read = name => fs.readFileSync(name, 'utf8')
const data = read('clips.js'), story = read('story.js')
const gallery = read('gallery.js').split('function roll')[0]
const game = story.slice(story.indexOf('let rounds'), story.indexOf('function quiz'))
const {clips, stats, milestone, src, simulate} = new Function(data+'\n'+gallery+'\n'+game+
  '\nreturn {clips, stats, milestone, src, simulate(){deal();return rounds.map(pair=>pair.map(i=>[i,views(clips[i][2])]))}}')()
assert(stats.uploads >= clips.length && stats.subscribers > 0)
assert.equal(new Set(clips.map(c=>c[0])).size, clips.length)
assert(milestone >= 0)
clips.forEach((c,i)=>assert(fs.statSync(src(i)).size > 0))
for(let n=0;n<100;n++){
  const pairs=simulate()
  assert.equal(new Set(pairs.flat().map(c=>c[0])).size,10)
  let last=Infinity
  for(const pair of pairs){
    const [a,b]=pair.map(c=>c[1]).sort((a,b)=>b-a)
    assert(a>b && b>0 && a/b<last)
    last=a/b
  }
}
console.log(stats, clips.length, 'Shorts validated')
