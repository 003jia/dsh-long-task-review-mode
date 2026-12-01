import assert from 'node:assert/strict'

/** Read the same decision token and job summary supplied to the primary model. */
export function feedbackCall(request, action, reason, kind) {
  for (const message of [...request.messages].reverse()) {
    if(message.role!=='user')continue
    for (const block of message.content) {
      if (block.type!=='text')continue
      for(const line of block.text.split('\n').reverse()){
        if(!line.startsWith('{"feedbackId":'))continue
        const {feedbackId,currentJob}=JSON.parse(line)
        assert.ok(feedbackId && currentJob.phase)
        return {name:'loop_tasks',args:{feedback:{id:feedbackId,action,reason,...(kind?{kind}:{})}}}
      }
    }
  }
  assert.fail('The model did not receive the pending feedback ID and current job.')
}
