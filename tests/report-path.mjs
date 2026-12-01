import {mkdirSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
/** Report file under DSH_LONG_TASK_REPORT_DIR, else the repository test-results directory. */
export function reportPath(name){
  const file=resolve(process.env.DSH_LONG_TASK_REPORT_DIR??resolve(import.meta.dirname,'../test-results'),name)
  mkdirSync(dirname(file),{recursive:true})
  return file
}
