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
assert(fs.existsSync('.nojekyll'), 'Pages must serve filenames starting with underscores')
const paths = clips.map((c,i)=>src(i))
for(const path of paths){
  assert.match(path, /^thumbs\/[a-zA-Z0-9_-]{11}\.jpg$/)
  const image=fs.readFileSync(path)
  assert(image.length > 1000 && image.readUInt16BE(0)===0xffd8 &&
         image.includes(Buffer.from([0xff,0xd9])), 'Invalid JPEG: '+path)
}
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

// Check the public files too. A successful local check cannot detect Pages exclusions.
async function checkPublished(){
  const base='https://akifkhan-dev.github.io/The-Cats-Get-Final-Cut/'
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms))
  async function matches(path){
    try {
      const response=await fetch(base+path+'?audit='+Date.now(),{signal:AbortSignal.timeout(15000)})
      return response.ok && fs.readFileSync(path).equals(Buffer.from(await response.arrayBuffer()))
    } catch {
      return false
    }
  }
  // Allow the new build to propagate before checking all the thumbnails.
  for(let n=0; n<12; n++){
    if(await matches('clips.js')) break
    if(n===11) throw Error('The new clips.js did not reach GitHub Pages')
    await wait(10000)
  }
  let pending=paths.slice()
  for(let attempt=0;attempt<5;attempt++){
    const failed=[]
    async function worker(){
      while(pending.length){
        const path=pending.pop()
        if(!await matches(path)) failed.push(path)
      }
    }
    await Promise.all(Array.from({length:8},worker))
    if(!failed.length){
      console.log('All',paths.length,'published thumbnails match the repository')
      return
    }
    pending=failed
    if(attempt<4) await wait(15000)
  }
  throw Error('Missing or different thumbnails on GitHub Pages: '+pending.join(', '))
}
if(process.argv.includes('--published')) checkPublished().catch(error=>{
  console.error(error.message)
  process.exitCode=1
})
