import * as setup from './domain/setup.mjs';
import { Router } from 'express';
import { authorize } from './auth.js';
import { transaction } from './db/connection.js';
import { loadRecruitment, saveRecruitment } from './db/recruitment.js';
import { createClock, toInstant } from './domain/clock.mjs';
import { invalidBody, isObject } from './domain/http.mjs';
import * as campaign from './domain/campaign.mjs';

export function resources(pool,config) {
  const router = Router();
  function route(method,path,roles,handler) {
    const middleware = roles ? [authorize(pool,config,roles)] : [];
    router[method](path,...middleware,async (req,res) => {
      const write = method !== 'get';
      const result = await transaction(pool,async db => {
        const state = await loadRecruitment(db,write);
        const before = write ? structuredClone(state) : null;
        const instant = config.DEMO_NOW ? state.demoNow ?? config.DEMO_NOW : toInstant(Date.now());
        const clock = createClock(instant,config.DEMO_NOW ? config.DEMO_CLOCK : 'fixed');
        const value = await handler({S:state,clock,user:req.user,params:req.params,
          query:new URLSearchParams(req.originalUrl.split('?')[1]), json() {
            if (!isObject(req.body)) throw invalidBody('Send one JSON object.');
            return req.body;
          }});
        if (write) {
          if (config.DEMO_NOW) state.demoNow=clock.now();
          await saveRecruitment(db,before,state);
        }
        return value;
      });
      res.status(result.status);
      if (result.headers) res.set(result.headers);
      if (result.bytes) res.type(result.type).send(result.bytes);
      else res.json(result.json);
    });
  }
  const exec = ['executive'];
  route('get','/campaign',null,campaign.getCampaign);
  route('get','/campaign/draft',exec,campaign.getDraft);
  route('put','/campaign/draft',exec,campaign.putDraft);
  route('post','/campaign/publish',exec,campaign.publish);
  route('post','/campaign/close-applications',exec,campaign.closeApplications);
  route('get','/interview-setup',exec,setup.getSetup);
  route('put','/interview-setup',exec,setup.putSetup);
  return router;
}
