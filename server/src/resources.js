import * as results from './domain/results.mjs';
import * as interviews from './domain/interviews.mjs';
import * as schedule from './domain/schedule.mjs';
import * as screening from './domain/screening.mjs';
import { readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { multipart } from './uploads.js';
import * as apps from './domain/applications.mjs';
import * as setup from './domain/setup.mjs';
import { Router, json } from 'express';
import { authorize } from './auth.js';
import { transaction } from './db/connection.js';
import { loadRecruitment, saveRecruitment } from './db/recruitment.js';
import { createClock, toInstant } from './domain/clock.mjs';
import { invalidBody, isObject } from './domain/http.mjs';
import * as campaign from './domain/campaign.mjs';

export function resources(pool, config) {
  const router = Router();
  function route(method, path, roles, handler, parse) {
    const middleware = roles ? [authorize(pool, config, roles)] : [];
    if (parse) middleware.push(parse);
    else if (method !== 'get') middleware.push(json({ limit: '256kb' }));
    router[method](path, ...middleware, async (req, res) => {
      const write = method !== 'get';
      const createdFiles = [];
      const result = await transaction(pool, async (db) => {
        const state = await loadRecruitment(db, write);
        const before = write ? structuredClone(state) : null;
        const instant = config.DEMO_NOW
          ? (state.demoNow ?? config.DEMO_NOW)
          : toInstant(Date.now());
        const clock = createClock(instant, config.DEMO_NOW ? config.DEMO_CLOCK : 'fixed');
        const value = await handler({
          S: state,
          clock,
          user: req.user,
          params: req.params,
          form: req.applicationForm,
          readCv: (key) => readFile(join(config.UPLOAD_DIR, key)),
          query: new URLSearchParams(
            req.originalUrl.includes('?')
              ? req.originalUrl.slice(req.originalUrl.indexOf('?') + 1)
              : '',
          ),
          json() {
            if (!isObject(req.body)) throw invalidBody('Send one JSON object.');
            return req.body;
          },
        });
        if (write) {
          if (config.DEMO_NOW) state.demoNow = clock.now();
          await saveRecruitment(db, before, state, config, createdFiles);
        }
        return value;
      }).catch(async (error) => {
        await Promise.all(createdFiles.map((path) => rm(path, { force: true })));
        throw error;
      });
      res.status(result.status);
      if (result.headers) res.set(result.headers);
      if (result.bytes) res.type(result.type).send(result.bytes);
      else res.json(result.json);
    });
  }
  const exec = ['executive'];
  route('get', '/campaign', null, campaign.getCampaign);
  route('get', '/campaign/draft', exec, campaign.getDraft);
  route('put', '/campaign/draft', exec, campaign.putDraft);
  route('post', '/campaign/publish', exec, campaign.publish);
  route('post', '/campaign/close-applications', exec, campaign.closeApplications);
  route('get', '/interview-setup', exec, setup.getSetup);
  route('put', '/interview-setup', exec, setup.putSetup);
  route('get', '/my/applications', ['applicant'], apps.listMine);
  route('post', '/my/applications', ['applicant'], apps.submit, multipart);
  route('get', '/my/applications/:id', ['applicant'], apps.getMine);
  route('get', '/applications/:id/cv', ['executive', 'applicant', 'interviewer'], apps.getCv);
  route('get', '/applications', exec, screening.list);
  route('get', '/applications/:id', exec, screening.getOne);
  route('patch', '/applications/:id', exec, screening.patch);
  route('get', '/exports/applications', exec, screening.exportApplications);
  route('get', '/schedule', exec, schedule.getSchedule);
  route('post', '/schedule/generate', exec, schedule.generate);
  route('post', '/schedule/draft/check', exec, schedule.checkDraft);
  route('put', '/schedule/draft', exec, schedule.saveDraft);
  route('post', '/schedule/confirm', exec, schedule.confirm);
  route('get', '/exports/schedule', exec, schedule.exportSchedule);
  route('get', '/interviews', ['interviewer'], interviews.listInterviews);
  route('get', '/interviews/:applicationId', ['interviewer'], interviews.getInterview);
  route(
    'post',
    '/interviews/:applicationId/assessment',
    ['interviewer'],
    interviews.submitAssessment,
  );
  route(
    'put',
    '/interviews/:applicationId/outcome',
    ['executive', 'interviewer'],
    interviews.putOutcome,
  );
  route('get', '/results', exec, results.getResults);
  route('put', '/results/:applicationId', exec, results.putResult);
  route('post', '/results/publish', exec, results.publishResults);
  route(
    'get',
    '/notifications',
    ['executive', 'applicant', 'interviewer'],
    results.listNotifications,
  );
  return router;
}
