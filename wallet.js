'use strict'
const execFile = require('node:util').promisify(require('node:child_process').execFile)
async function rpc(...args) {
  const {stdout} = await execFile('zcash-cli', ['-testnet', ...args], {
    encoding:'utf8', timeout:12000, windowsHide:true, maxBuffer:8000000
  })
  return JSON.parse(stdout)
}

async function walletSnapshot(address, call=rpc) {
  async function tip() {
    const info = await call('getblockchaininfo')
    if (info.chain !== 'test' || info.initial_block_download_complete !== true ||
        !Number.isSafeInteger(info.blocks) || info.blocks <= 0 || info.blocks !== info.headers ||
        !/^[a-f0-9]{64}$/i.test(info.bestblockhash)) throw Error('sync')
    return info.bestblockhash
  }
  const hash = await tip()
  const rows = await call('z_listreceivedbyaddress',address,'1')
  if (hash !== await tip()) throw Error('sync')
  return rows
}
module.exports=walletSnapshot
