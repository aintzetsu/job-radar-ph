import { mergeListings, postingKeys } from './job-listings.js';

export const feeds = [
  { name: 'RWS TrainAI', provider: 'lever', url: 'https://api.lever.co/v0/postings/rws?mode=json' },
  { name: 'Welo Data', provider: 'lever', url: 'https://api.lever.co/v0/postings/weloglobal?mode=json&location=Philippines' },
  { name: 'Innodata', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/innodatainc/jobs?content=true' },
  { name: 'LILT', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/lilt-production' },
  { name: 'TSMG', provider: 'lever', url: 'https://api.lever.co/v0/postings/tsmg?mode=json&location=Remote%20in%20Philippines' },
  { name: 'ReadyOn', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/readyon.ai' },
  { name: 'LevelUp', provider: 'lever', url: 'https://api.lever.co/v0/postings/levelup?mode=json' },
  { name: 'Outsourced Staff', provider: 'lever', url: 'https://api.lever.co/v0/postings/outsourcedstaff?mode=json' },
  { name: 'Scale AI', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/scaleai/jobs?content=true' },
  { name: 'Appen', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/appen/jobs?content=true' },
  { name: 'Maya PH', provider: 'lever', url: 'https://api.lever.co/v0/postings/maya?mode=json' },
  { name: 'Canonical', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/canonical/jobs?content=true' },
  { name: 'GitLab', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/gitlab/jobs?content=true' },
  { name: 'Anthropic', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/anthropic/jobs?content=true' },
  { name: 'OpenAI', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/openai' },
  { name: 'Cohere', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/cohere' },
  { name: 'Perplexity AI', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/perplexity' },
  { name: 'Linear', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/linear' },
  { name: 'Vercel', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/vercel/jobs?content=true' },
  { name: 'Supabase', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/supabase' },
  { name: 'PostHog', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/posthog' },
  { name: 'Notion', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/notion' },
  { name: 'Figma', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/figma/jobs?content=true' },
  { name: 'Cloudflare', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/cloudflare/jobs?content=true' },
  { name: 'Stripe', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/stripe/jobs?content=true' },
  { name: 'Coinbase', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/coinbase/jobs?content=true' },
  { name: 'Spotify', provider: 'lever', url: 'https://api.lever.co/v0/postings/spotify?mode=json' },
  { name: 'Mozilla', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/mozilla/jobs?content=true' },
  { name: 'Wikimedia', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/wikimedia/jobs?content=true' },
  { name: 'Buffer', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/buffer' },
  { name: 'Sourcegraph', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/sourcegraph91/jobs?content=true' },
  { name: 'Elastic', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/elastic/jobs?content=true' },
  { name: 'Grafana Labs', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/grafanalabs/jobs?content=true' },
  { name: 'Databricks', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/databricks/jobs?content=true' },
  { name: 'Airbnb', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/airbnb/jobs?content=true' },
  { name: 'Dropbox', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/dropbox/jobs?content=true' },
  { name: 'Reddit', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/reddit/jobs?content=true' },
  { name: 'Discord', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/discord/jobs?content=true' },
  { name: 'Twilio', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/twilio/jobs?content=true' },
  { name: 'Okta', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/okta/jobs?content=true' },
  { name: 'MongoDB', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/mongodb/jobs?content=true' },
  { name: 'Datadog', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/datadog/jobs?content=true' },
  { name: 'Brex', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/brex/jobs?content=true' },
  { name: 'Duolingo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/duolingo/jobs?content=true' },
  { name: 'Coursera', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/coursera/jobs?content=true' },
  { name: 'Airtable', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/airtable/jobs?content=true' },
  { name: 'Asana', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/asana/jobs?content=true' },
  { name: 'Pinterest', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/pinterest/jobs?content=true' },
  { name: 'Robinhood', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/robinhood/jobs?content=true' },
  { name: 'Wise', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/wise/jobs?content=true' },
  { name: 'Celonis', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/celonis/jobs?content=true' },
  { name: 'ElevenLabs', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/elevenlabs' },
  { name: 'Replit', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/replit' },
  { name: 'Modal', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/modal' },
  { name: 'Ramp', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/ramp' },
  { name: 'Vanta', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/vanta' },
  { name: 'Resend', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/resend' },
  { name: 'Palantir', provider: 'lever', url: 'https://api.lever.co/v0/postings/palantir?mode=json' },
  { name: 'Zoox', provider: 'lever', url: 'https://api.lever.co/v0/postings/zoox?mode=json' },
  { name: 'Zapier', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/zapier' },
  { name: 'Gusto', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/gusto/jobs?content=true' },
  { name: 'Cursor', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/cursor' },
  { name: 'LangChain', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/langchain' },
  { name: 'Tailscale', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/tailscale/jobs?content=true' },
  { name: 'PlanetScale', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/planetscale/jobs?content=true' },
  { name: 'Intercom', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/intercom/jobs?content=true' },
  { name: 'Invisible Tech', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/invisibletech/jobs?content=true' },
  { name: 'Mercor', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/mercor' },
  { name: 'Snorkel AI', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/snorkelai/jobs?content=true' },
  { name: 'Labelbox', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/labelbox/jobs?content=true' },
  { name: 'Roboflow', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/roboflow' },
  { name: 'Netlify', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/netlify/jobs?content=true' },
  { name: 'Together AI', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/togetherai/jobs?content=true' },
  { name: 'Webflow', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/webflow' },
  { name: 'Remote', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/remote/jobs?content=true' },
  { name: 'Oyster', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/oyster' },
  { name: '1Password', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/1password' },
  { name: 'Proton', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/proton/jobs?content=true' },
  { name: 'Sentry', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/sentry' },
  { name: 'Calendly', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/calendly/jobs?content=true' },
  { name: 'Substack', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/substack' },
  { name: 'Descript', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/descript/jobs?content=true' },
  { name: 'Deliveroo', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/deliveroo' },
  { name: 'Veeva', provider: 'lever', url: 'https://api.lever.co/v0/postings/veeva?mode=json' },
  { name: 'Neon', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/neon' },
  { name: 'Rocket Lab', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/rocketlab/jobs?content=true' },
  { name: 'Airwallex', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/airwallex' },
  { name: 'Weloglobal', provider: 'lever', url: 'https://api.lever.co/v0/postings/weloglobal?mode=json' },
  { name: 'Lyra Health', provider: 'lever', url: 'https://api.lever.co/v0/postings/lyrahealth?mode=json' },
  { name: 'Relativity', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/relativity/jobs?content=true' },
  { name: 'Zscaler', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/zscaler/jobs?content=true' },
  { name: 'Okx', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/okx/jobs?content=true' },
  { name: 'Snowflake', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/snowflake' },
  { name: 'Braze', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/braze/jobs?content=true' },
  { name: 'Agoda', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/agoda/jobs?content=true' },
  { name: 'Toast', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/toast/jobs?content=true' },
  { name: 'Samsara', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/samsara/jobs?content=true' },
  { name: 'Roblox', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/roblox/jobs?content=true' },
  { name: 'Adyen', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/adyen/jobs?content=true' },
  { name: 'Tripactions', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/tripactions/jobs?content=true' },
  { name: 'Sezzle', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/sezzle/jobs?content=true' },
  { name: 'Binance', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/binance/jobs?content=true' },
  { name: 'Affirm', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/affirm/jobs?content=true' },
  { name: 'Clickhouse', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/clickhouse' },
  { name: 'Flexport', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/flexport/jobs?content=true' },
  { name: 'Vast', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/vast/jobs?content=true' },
  { name: 'Fivetran', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/fivetran/jobs?content=true' },
  { name: 'Iceye', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/iceye' },
  { name: 'Riot Games', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/riotgames/jobs?content=true' },
  { name: 'Deliveroo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/deliveroo/jobs?content=true' },
  { name: 'Wolt', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/wolt/jobs?content=true' },
  { name: 'Block', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/block/jobs?content=true' },
  { name: 'Skydio', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/skydio' },
  { name: 'Scopely', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/scopely/jobs?content=true' },
  { name: 'Bybit', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bybit/jobs?content=true' },
  { name: 'Plaid', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/plaid' },
  { name: 'Lyft', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/lyft/jobs?content=true' },
  { name: 'Epic Games', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/epicgames/jobs?content=true' },
  { name: 'Cerebras', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/cerebras' },
  { name: 'Klaviyo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/klaviyo/jobs?content=true' },
  { name: 'Xero', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/xero' },
  { name: 'Preply', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/preply' },
  { name: '1x', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/1x' },
  { name: 'Zip', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/zip' },
  { name: 'Ripple', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ripple/jobs?content=true' },
  { name: 'Baseten', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/baseten' },
  { name: 'Fireworks', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/fireworks' },
  { name: 'Justworks', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/justworks/jobs?content=true' },
  { name: 'Instacart', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/instacart/jobs?content=true' },
  { name: 'Voodoo', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/voodoo' },
  { name: 'ZoomInfo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/zoominfo/jobs?content=true' },
  { name: 'Crypto', provider: 'lever', url: 'https://api.lever.co/v0/postings/crypto?mode=json' },
  { name: 'Temporal', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/temporal' },
  { name: 'Coins', provider: 'lever', url: 'https://api.lever.co/v0/postings/coins?mode=json' },
  { name: 'Tcs', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/tcs/jobs?content=true' },
  { name: 'Apptronik', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/apptronik/jobs?content=true' },
  { name: 'Vultr', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/vultr' },
  { name: 'Carta', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/carta/jobs?content=true' },
  { name: 'Chime', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/chime/jobs?content=true' },
  { name: 'Smartsheet', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/smartsheet/jobs?content=true' },
  { name: 'Uberfreight', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/uberfreight/jobs?content=true' },
  { name: 'Exa', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/exa' },
  { name: 'Faire', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/faire/jobs?content=true' },
  { name: 'Mercury', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/mercury/jobs?content=true' },
  { name: 'Wrike', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/wrike/jobs?content=true' },
  { name: 'Range', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/range' },
  { name: 'Twistbioscience', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/twistbioscience/jobs?content=true' },
  { name: 'Bitgo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bitgo/jobs?content=true' },
  { name: 'Bloomreach', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bloomreach/jobs?content=true' },
  { name: 'Ro', provider: 'lever', url: 'https://api.lever.co/v0/postings/ro?mode=json' },
  { name: 'Monzo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/monzo/jobs?content=true' },
  { name: 'Sofi', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/sofi/jobs?content=true' },
  { name: 'Mulberry', provider: 'lever', url: 'https://api.lever.co/v0/postings/mulberry?mode=json' },
  { name: 'Fastly', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/fastly/jobs?content=true' },
  { name: 'Pagerduty', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/pagerduty/jobs?content=true' },
  { name: 'Contentful', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/contentful/jobs?content=true' },
  { name: 'Deepgram', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/deepgram' },
  { name: 'Moloco', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/moloco/jobs?content=true' },
  { name: 'ClickUp', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/clickup' },
  { name: 'Reply', provider: 'lever', url: 'https://api.lever.co/v0/postings/reply?mode=json' },
  { name: 'Amplitude', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/amplitude' },
  { name: 'Docker', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/docker' },
  { name: 'Apollo', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/apollo' },
  { name: 'G2', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/g2' },
  { name: 'Physicalintelligence', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/physicalintelligence' },
  { name: 'Applovin', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/applovin/jobs?content=true' },
  { name: 'New Relic', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/newrelic/jobs?content=true' },
  { name: 'Included Health', provider: 'lever', url: 'https://api.lever.co/v0/postings/includedhealth?mode=json' },
  { name: 'Bitwarden', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bitwarden/jobs?content=true' },
  { name: 'Blacksky', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/blacksky/jobs?content=true' },
  { name: 'Mixpanel', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/mixpanel/jobs?content=true' },
  { name: 'Render', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/render' },
  { name: 'Trustpilot', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/trustpilot/jobs?content=true' },
  { name: 'Snyk', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/snyk' },
  { name: 'Coupa', provider: 'lever', url: 'https://api.lever.co/v0/postings/coupa?mode=json' },
  { name: 'Fireblocks', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/fireblocks/jobs?content=true' },
  { name: 'AngelList', provider: 'lever', url: 'https://api.lever.co/v0/postings/angellist?mode=json' },
  { name: 'Starburst', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/starburst/jobs?content=true' },
  { name: '6sense', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/6sense/jobs?content=true' },
  { name: 'Backblaze', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/backblaze/jobs?content=true' },
  { name: 'Plane', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/plane' },
  { name: 'LaunchDarkly', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/launchdarkly/jobs?content=true' },
  { name: 'Yext', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/yext/jobs?content=true' },
  { name: 'Incident', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/incident' },
  { name: 'Surfshark', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/surfshark' },
  { name: 'Livekit', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/livekit' },
  { name: 'Later', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/later/jobs?content=true' },
  { name: 'Sanity', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/sanity' },
  { name: 'Turing', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/turing/jobs?content=true' },
  { name: 'Figure', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/figure/jobs?content=true' },
  { name: 'Culture Amp', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/cultureamp/jobs?content=true' },
  { name: 'Attentive', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/attentive/jobs?content=true' },
  { name: 'Vonage', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/vonage/jobs?content=true' },
  { name: 'Algolia', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/algolia/jobs?content=true' },
  { name: 'Redis', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/redis' },
  { name: 'Certik', provider: 'lever', url: 'https://api.lever.co/v0/postings/certik?mode=json' },
  { name: 'Supercell', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/supercell' },
  { name: 'Workos', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/workos' },
  { name: 'Synthesia', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/synthesia' },
  { name: 'Salesloft', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/salesloft/jobs?content=true' },
  { name: 'Paxos', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/paxos' },
  { name: 'Anyscale', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/anyscale' },
  { name: 'Gemini', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/gemini/jobs?content=true' },
  { name: 'Astronomer', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/astronomer' },
  { name: 'Toptal', provider: 'lever', url: 'https://api.lever.co/v0/postings/toptal?mode=json' },
  { name: 'Spire', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/spire/jobs?content=true' },
  { name: 'Sumologic', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/sumologic/jobs?content=true' },
  { name: 'N26', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/n26/jobs?content=true' },
  { name: 'Attio', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/attio' },
  { name: 'Liftoff', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/liftoff/jobs?content=true' },
  { name: 'Customer.io', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/customerio/jobs?content=true' },
  { name: 'Orbital', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/orbital' },
  { name: 'Patreon', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/patreon' },
  { name: 'Bandwidth', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bandwidth/jobs?content=true' },
  { name: 'A16z', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/a16z/jobs?content=true' },
  { name: 'Udacity', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/udacity/jobs?content=true' },
  { name: 'Stellar', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/stellar' },
  { name: 'Yugabyte', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/yugabyte/jobs?content=true' },
  { name: 'Iterable', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/iterable' },
  { name: 'Xendit', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/xendit/jobs?content=true' },
  { name: 'Lemlist', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/lemlist' },
  { name: 'Assemblyai', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/assemblyai/jobs?content=true' },
  { name: 'Alchemy', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/alchemy' },
  { name: 'Ledger', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/ledger' },
  { name: 'Sprout Social', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/sproutsocial/jobs?content=true' },
  { name: 'Hootsuite', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/hootsuite/jobs?content=true' },
  { name: 'Pika', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/pika' },
  { name: 'Ginkgobioworks', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ginkgobioworks/jobs?content=true' },
  { name: 'Midjourney', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/midjourney' },
  { name: 'Glide', provider: 'lever', url: 'https://api.lever.co/v0/postings/glide?mode=json' },
  { name: 'Tripadvisor', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/tripadvisor/jobs?content=true' },
  { name: 'Phantom', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/phantom' },
  { name: 'Heygen', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/heygen/jobs?content=true' },
  { name: 'Honeycomb', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/honeycomb/jobs?content=true' },
  { name: 'Outreach', provider: 'lever', url: 'https://api.lever.co/v0/postings/outreach?mode=json' },
  { name: 'Project44', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/project44/jobs?content=true' },
  { name: 'Bird', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bird/jobs?content=true' },
  { name: 'Tavily', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/tavily/jobs?content=true' },
  { name: 'Airbyte', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/airbyte' },
  { name: 'Circleci', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/circleci/jobs?content=true' },
  { name: 'Bland', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/bland' },
  { name: 'Firecrawl', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/firecrawl' },
  { name: 'Apify', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/apify' },
  { name: 'Dexterity', provider: 'lever', url: 'https://api.lever.co/v0/postings/dexterity?mode=json' },
  { name: 'Lithic', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/lithic/jobs?content=true' },
  { name: 'Demandbase', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/demandbase' },
  { name: 'Dashlane', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/dashlane/jobs?content=true' },
  { name: 'HackerOne', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/hackerone' },
  { name: 'Extend', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/extend/jobs?content=true' },
  { name: 'Tala', provider: 'lever', url: 'https://api.lever.co/v0/postings/tala?mode=json' },
  { name: 'Insitro', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/insitro' },
  { name: 'Zilliz', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/zilliz' },
  { name: 'Buildkite', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/buildkite/jobs?content=true' },
  { name: 'Storyblok', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/storyblok/jobs?content=true' },
  { name: 'Miro', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/miro' },
  { name: 'Sauce Labs', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/saucelabs/jobs?content=true' },
  { name: 'Lastpass', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/lastpass/jobs?content=true' },
  { name: 'Foundry', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/foundry/jobs?content=true' },
  { name: 'Cockroach Labs', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/cockroachlabs/jobs?content=true' },
  { name: 'Gorgias', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/gorgias' },
  { name: 'Mural', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/mural' },
  { name: 'Bugcrowd', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bugcrowd/jobs?content=true' },
  { name: 'Consensys', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/consensys/jobs?content=true' },
  { name: 'Fourkites', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/fourkites/jobs?content=true' },
  { name: 'Abound', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/abound' },
  { name: 'Doximity', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/doximity/jobs?content=true' },
  { name: 'Boom', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/boom' },
  { name: 'Axiom', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/axiom/jobs?content=true' },
  { name: 'Veracode', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/veracode/jobs?content=true' },
  { name: 'Neon', provider: 'lever', url: 'https://api.lever.co/v0/postings/neon?mode=json' },
  { name: 'Babbel', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/babbel' },
  { name: 'FullStory', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/fullstory' },
  { name: 'Lightspeed', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/lightspeed' },
  { name: 'Hedra', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/hedra' },
  { name: 'Harmonic', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/harmonic' },
  { name: 'Y Combinator', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/ycombinator' },
  { name: 'Sanctuary', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/sanctuary' },
  { name: 'Pinecone', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/pinecone' },
  { name: 'LogRocket', provider: 'lever', url: 'https://api.lever.co/v0/postings/logrocket?mode=json' },
  { name: 'Speechmatics', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/speechmatics/jobs?content=true' },
  { name: 'Synack', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/synack/jobs?content=true' },
  { name: 'Uniswap', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/uniswap' },
  { name: 'Thoughtworks', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/thoughtworks' },
  { name: 'Branch', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/branch/jobs?content=true' },
  { name: 'Amwell', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/amwell/jobs?content=true' },
  { name: 'Railway', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/railway' },
  { name: 'Help Scout', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/helpscout' },
  { name: 'Photoroom', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/photoroom' },
  { name: 'Motherduck', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/motherduck' },
  { name: 'Modern Treasury', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/moderntreasury' },
  { name: 'Cloudinary', provider: 'lever', url: 'https://api.lever.co/v0/postings/cloudinary?mode=json' },
  { name: 'Postscript', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/postscript/jobs?content=true' },
  { name: 'Chromatic', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/chromatic' },
  { name: 'Wasabi', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/wasabi/jobs?content=true' },
  { name: 'Openzeppelin', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/openzeppelin/jobs?content=true' },
  { name: 'Narvar', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/narvar/jobs?content=true' },
  { name: 'Aftership', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/aftership/jobs?content=true' },
  { name: 'Insider', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/insider/jobs?content=true' },
  { name: 'Prefect', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/prefect' },
  { name: 'Vapi', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/vapi' },
  { name: '15Five', provider: 'lever', url: 'https://api.lever.co/v0/postings/15five?mode=json' },
  { name: 'Ghost', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ghost/jobs?content=true' },
  { name: 'Andela', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/andela' },
  { name: 'Cambly', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/cambly' },
  { name: 'Mintlify', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/mintlify' },
  { name: 'Circle', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/circle' },
  { name: 'Route', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/route/jobs?content=true' },
  { name: 'Kickstarter', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/kickstarter/jobs?content=true' },
  { name: 'Sequoia', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/sequoia' },
  { name: 'Bruno', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/bruno' },
  { name: 'Pingcap', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/pingcap/jobs?content=true' },
  { name: 'Rev', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/rev' },
  { name: 'Expensify', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/expensify' },
  { name: 'Lattice', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/lattice/jobs?content=true' },
  { name: 'Khan Academy', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/khanacademy/jobs?content=true' },
  { name: 'Compound', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/compound' },
  { name: 'Pubnub', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/pubnub/jobs?content=true' },
  { name: 'Modern Health', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/modernhealth/jobs?content=true' },
  { name: 'Stabilityai', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/stabilityai/jobs?content=true' },
  { name: 'Treasuryprime', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/treasuryprime/jobs?content=true' },
  { name: 'Close', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/close' },
  { name: 'Gitbook', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/gitbook' },
  { name: 'Descope', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/descope/jobs?content=true' },
  { name: 'Twingate', provider: 'lever', url: 'https://api.lever.co/v0/postings/twingate?mode=json' },
  { name: 'Magic Eden', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/magiceden' },
  { name: 'Immutable', provider: 'lever', url: 'https://api.lever.co/v0/postings/immutable?mode=json' },
  { name: 'Motive', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/motive/jobs?content=true' },
  { name: 'Loopreturns', provider: 'lever', url: 'https://api.lever.co/v0/postings/loopreturns?mode=json' },
  { name: 'Serif', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/serif/jobs?content=true' },
  { name: 'Ideogram', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/ideogram' },
  { name: 'Cbinsights', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/cbinsights/jobs?content=true' },
  { name: 'Maven', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/maven' },
  { name: 'Weaviate', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/weaviate' },
  { name: 'Fly', provider: 'lever', url: 'https://api.lever.co/v0/postings/fly?mode=json' },
  { name: 'Prometheus', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/prometheus' },
  { name: 'Mux', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/mux' },
  { name: 'Udemy', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/udemy/jobs?content=true' },
  { name: 'Mabl', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/mabl/jobs?content=true' },
  { name: 'Wistia', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/wistia' },
  { name: 'Clerk', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/clerk' },
  { name: 'Quicknode', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/quicknode' },
  { name: 'OpenSea', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/opensea' },
  { name: 'Medium', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/medium/jobs?content=true' },
  { name: 'Athena', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/athena/jobs?content=true' },
  { name: 'Zenrows', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/zenrows/jobs?content=true' },
  { name: 'Ramp', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ramp/jobs?content=true' },
  { name: 'Hightouch', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/hightouch' },
  { name: 'Orca', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/orca' },
  { name: 'Bubble', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/bubble' },
  { name: 'Unit', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/unit' },
  { name: 'Eclipse', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/eclipse/jobs?content=true' },
  { name: 'Bunny', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/bunny' },
  { name: 'Ankorstore', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/ankorstore' },
  { name: 'Charthop', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/charthop' },
  { name: 'Calm', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/calm/jobs?content=true' },
  { name: 'Archer', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/archer/jobs?content=true' },
  { name: 'ChargePoint', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/chargepoint/jobs?content=true' },
  { name: 'Nuro', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/nuro/jobs?content=true' },
  { name: 'Waymo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/waymo/jobs?content=true' },
  { name: 'Lucid Motors', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/lucidmotors/jobs?content=true' },
  { name: 'Redwoodmaterials', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/redwoodmaterials/jobs?content=true' },
  { name: 'Upstart', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/upstart/jobs?content=true' },
  { name: 'Opploans', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/opploans/jobs?content=true' },
  { name: 'Formenergy', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/formenergy' },
  { name: 'Betterment', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/betterment/jobs?content=true' },
  { name: 'Public', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/public/jobs?content=true' },
  { name: 'Acorns', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/acorns' },
  { name: 'Jane Street', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/janestreet/jobs?content=true' },
  { name: 'Jump Trading', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/jumptrading/jobs?content=true' },
  { name: 'Virtu', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/virtu/jobs?content=true' },
  { name: 'Imc', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/imc/jobs?content=true' },
  { name: 'Poshmark', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/poshmark' },
  { name: 'StockX', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/stockx/jobs?content=true' },
  { name: 'Peloton', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/peloton/jobs?content=true' },
  { name: 'Tonal', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/tonal' },
  { name: 'Oura', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/oura/jobs?content=true' },
  { name: 'Whoop', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/whoop' },
  { name: 'Strava', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/strava' },
  { name: 'Zwift', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/zwift/jobs?content=true' },
  { name: 'AllTrails', provider: 'lever', url: 'https://api.lever.co/v0/postings/alltrails?mode=json' },
  { name: 'Newsela', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/newsela/jobs?content=true' },
  { name: 'Amplify', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/amplify' },
  { name: 'Clever', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/clever/jobs?content=true' },
  { name: 'Classdojo', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/classdojo' },
  { name: 'Seesaw', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/seesaw/jobs?content=true' },
  { name: 'Instructure', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/instructure' },
  { name: 'Appian', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/appian/jobs?content=true' },
  { name: 'UiPath', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/uipath' },
  { name: 'Dialpad', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/dialpad/jobs?content=true' },
  { name: 'Five9', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/five9/jobs?content=true' },
  { name: 'Nice', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/nice/jobs?content=true' },
  { name: 'Mendix', provider: 'lever', url: 'https://api.lever.co/v0/postings/mendix?mode=json' },
  { name: 'Compa', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/compa' },
  { name: 'Ledgy', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ledgy/jobs?content=true' },
  { name: 'Nubank', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/nubank' },
  { name: 'Ebanx', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ebanx/jobs?content=true' },
  { name: 'Stone', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/stone/jobs?content=true' },
  { name: 'Moniepoint', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/moniepoint/jobs?content=true' },
  { name: 'Groww', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/groww/jobs?content=true' },
  { name: 'Kavak', provider: 'lever', url: 'https://api.lever.co/v0/postings/kavak?mode=json' },
  { name: 'Newton', provider: 'lever', url: 'https://api.lever.co/v0/postings/newton?mode=json' },
  { name: 'Tanium', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/tanium/jobs?content=true' },
  { name: 'BeyondTrust', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/beyondtrust/jobs?content=true' },
  { name: 'Ping Identity', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/pingidentity/jobs?content=true' },
  { name: 'Jamf', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/jamf/jobs?content=true' },
  { name: 'Drata', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/drata' },
  { name: 'Secureframe', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/secureframe' },
  { name: 'Thoropass', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/thoropass/jobs?content=true' },
  { name: 'Hyperproof', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/hyperproof/jobs?content=true' },
  { name: 'Osano', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/osano/jobs?content=true' },
  { name: 'Ketch', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ketch/jobs?content=true' },
  { name: 'JumpCloud', provider: 'lever', url: 'https://api.lever.co/v0/postings/jumpcloud?mode=json' },
  { name: 'OneTrust', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/onetrust/jobs?content=true' },
  { name: 'Bigid', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bigid/jobs?content=true' },
  { name: 'Vector', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/vector' },
  { name: 'Didomi', provider: 'lever', url: 'https://api.lever.co/v0/postings/didomi?mode=json' },
  { name: 'Pendo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/pendo/jobs?content=true' },
  { name: 'Appcues', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/appcues' },
  { name: 'Trustarc', provider: 'lever', url: 'https://api.lever.co/v0/postings/trustarc?mode=json' },
  { name: 'Crisp', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/crisp' },
  { name: 'Disney', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/disney/jobs?content=true' },
  { name: 'Pocket', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/pocket' },
  { name: 'Raindrop', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/raindrop' },
  { name: 'Twitch', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/twitch/jobs?content=true' },
  { name: 'Rumble', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/rumble/jobs?content=true' },
  { name: 'Bungie', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bungie/jobs?content=true' },
  { name: 'Runway', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/runway' },
  { name: 'Bethesda', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bethesda/jobs?content=true' },
  { name: 'Naughtydog', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/naughtydog/jobs?content=true' },
  { name: 'Insomniac', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/insomniac/jobs?content=true' },
  { name: 'Bandainamco', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/bandainamco/jobs?content=true' },
  { name: 'Nintendo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/nintendo/jobs?content=true' },
  { name: 'Dream Games', provider: 'lever', url: 'https://api.lever.co/v0/postings/dreamgames?mode=json' },
  { name: 'Beam', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/beam/jobs?content=true' },
  { name: 'Peakgames', provider: 'lever', url: 'https://api.lever.co/v0/postings/peakgames?mode=json' },
  { name: 'Jamcity', provider: 'lever', url: 'https://api.lever.co/v0/postings/jamcity?mode=json' },
  { name: 'CoreWeave', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/coreweave/jobs?content=true' },
  { name: 'Youcom', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/youcom/jobs?content=true' },
  { name: 'Crusoe', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/crusoe' },
  { name: 'Fluidstack', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/fluidstack' },
  { name: 'Brave', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/brave/jobs?content=true' },
  { name: 'Warp', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/warp' },
  { name: 'Zed', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/zed' },
  { name: 'Fig', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/fig' },
  { name: 'Sweep', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/sweep' },
  { name: 'Cognition', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/cognition' },
  { name: 'Magic', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/magic' },
  { name: 'StackBlitz', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/stackblitz/jobs?content=true' },
  { name: 'Glitch', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/glitch' },
  { name: 'Poolside', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/poolside' },
  { name: 'Coder', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/coder' },
  { name: 'Depot', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/depot' },
  { name: 'Namespace', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/namespace' },
  { name: 'Pivotal', provider: 'lever', url: 'https://api.lever.co/v0/postings/pivotal?mode=json' },
  { name: 'Wpp', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/wpp/jobs?content=true' },
  { name: 'Rga', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/rga/jobs?content=true' },
  { name: 'Ideo', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ideo/jobs?content=true' },
  { name: 'Akqa', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/akqa/jobs?content=true' },
  { name: 'Ogilvy', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/ogilvy/jobs?content=true' },
  { name: 'Grey', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/grey/jobs?content=true' },
  { name: 'Anomaly', provider: 'lever', url: 'https://api.lever.co/v0/postings/anomaly?mode=json' },
  { name: 'Roku', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/roku/jobs?content=true' },
  { name: 'Doordashusa', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/doordashusa/jobs?content=true' },
  { name: 'HelloFresh', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/hellofresh/jobs?content=true' },
  { name: 'TaskRabbit', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/taskrabbit/jobs?content=true' },
  { name: 'Nextdoor', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/nextdoor/jobs?content=true' },
  { name: 'Thumbtack', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/thumbtack' },
  { name: 'Hopper', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/hopper' },
  { name: 'Flex', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/flex/jobs?content=true' },
  { name: 'Kayak', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/kayak' },
  { name: 'Industrious', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/industrious' },
  { name: 'Houzz', provider: 'lever', url: 'https://api.lever.co/v0/postings/houzz?mode=json' },
  { name: 'Upgrade', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/upgrade/jobs?content=true' },
  { name: 'Peerspace', provider: 'lever', url: 'https://api.lever.co/v0/postings/peerspace?mode=json' },
  { name: 'Squarespace', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/squarespace/jobs?content=true' },
  { name: 'Prosper', provider: 'lever', url: 'https://api.lever.co/v0/postings/prosper?mode=json' },
  { name: 'Rover', provider: 'lever', url: 'https://api.lever.co/v0/postings/rover?mode=json' },
  { name: 'Gongio', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/gongio/jobs?content=true' },
  { name: 'Restream', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/restream' },
  { name: 'Take-Two', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/take2' },
  { name: 'Larian', provider: 'lever', url: 'https://api.lever.co/v0/postings/larian?mode=json' },
  { name: 'Deel', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/deel' },
  { name: 'Remote.com', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/remotecom/jobs?content=true' },
  { name: 'HubSpot', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/hubspot/jobs?content=true' },
  { name: 'Grammarly', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/grammarly/jobs?content=true' },
  { name: 'Kraken', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/kraken.com' },
  { name: 'Shopify', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/shopify' },
  { name: 'Weights & Biases', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/wandb/jobs?content=true' },
  { name: 'Mistral AI', provider: 'lever', url: 'https://api.lever.co/v0/postings/mistral?mode=json' },
  { name: 'Fireworks AI', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/fireworks.ai' },
  { name: 'Groq', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/groq/jobs?content=true' },
  { name: 'Retool', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/retool/jobs?content=true' },
  { name: 'Automattic', provider: 'greenhouse', url: 'https://boards-api.greenhouse.io/v1/boards/automattic/jobs?content=true' },
  { name: 'Suno', provider: 'ashby', url: 'https://api.ashbyhq.com/posting-api/job-board/suno' },
  { name: "7shifts", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/7shifts" },
  { name: "Adapt", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/adapt" },
  { name: "Acquia", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/acquia/jobs?content=true" },
  { name: "AKASA", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/akasa" },
  { name: "Alan", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/alan" },
  { name: "Anomalo", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/anomalo" },
  { name: "Altana", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/altana" },
  { name: "AppFolio", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/appfolio" },
  { name: "AppOmni", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/appomni/jobs?content=true" },
  { name: "1inch", provider: "lever", url: "https://api.lever.co/v0/postings/1inch?mode=json" },
  { name: "Arch", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/arch" },
  { name: "ActiveCampaign", provider: "lever", url: "https://api.lever.co/v0/postings/activecampaign?mode=json" },
  { name: "Arena", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/arena" },
  { name: "Aura", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/aura/jobs?content=true" },
  { name: "Atlan", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/atlan" },
  { name: "AuthZed", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/authzed" },
  { name: "Ashby", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/ashby" },
  { name: "Ataccama", provider: "lever", url: "https://api.lever.co/v0/postings/ataccama?mode=json" },
  { name: "Arcadia", provider: "lever", url: "https://api.lever.co/v0/postings/arcadia?mode=json" },
  { name: "Artemis", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/artemis" },
  { name: "Aviatrix", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/aviatrix/jobs?content=true" },
  { name: "Back Market", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/backmarket" },
  { name: "Blockdaemon", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/blockdaemon" },
  { name: "Benevity", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/benevity" },
  { name: "Benchling", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/benchling" },
  { name: "Blend", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/blend/jobs?content=true" },
  { name: "BetterUp", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/betterup" },
  { name: "Bitpanda", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/bitpanda/jobs?content=true" },
  { name: "Brilliant", provider: "lever", url: "https://api.lever.co/v0/postings/brilliant?mode=json" },
  { name: "brightwheel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/brightwheel" },
  { name: "Blockchain.com", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/blockchain/jobs?content=true" },
  { name: "Cabify", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/cabify/jobs?content=true" },
  { name: "Checkr", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/checkr/jobs?content=true" },
  { name: "Column", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/column" },
  { name: "Axon", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/axon/jobs?content=true" },
  { name: "Dapper Labs", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/dapper" },
  { name: "Collibra", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/collibra/jobs?content=true" },
  { name: "Cision", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/cision/jobs?content=true" },
  { name: "Cresta", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/cresta/jobs?content=true" },
  { name: "Cortex", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/cortex/jobs?content=true" },
  { name: "Cribl", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/cribl" },
  { name: "ComplyAdvantage", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/complyadvantage/jobs?content=true" },
  { name: "Current", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/current/jobs?content=true" },
  { name: "CLEAR", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/clear/jobs?content=true" },
  { name: "Contentsquare", provider: "lever", url: "https://api.lever.co/v0/postings/contentsquare?mode=json" },
  { name: "DevRev", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/devrev/jobs?content=true" },
  { name: "Dune", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/dune" },
  { name: "Dave", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/dave" },
  { name: "DeepL", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/deepl" },
  { name: "Cohere Health", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/coherehealth/jobs?content=true" },
  { name: "Dispatch", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/dispatch" },
  { name: "Dremio", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/dremio/jobs?content=true" },
  { name: "Duffel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/duffel" },
  { name: "DriveWealth", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/drivewealth" },
  { name: "Dataiku", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/dataiku/jobs?content=true" },
  { name: "Echelon", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/echelon" },
  { name: "Encore", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/encore/jobs?content=true" },
  { name: "Endless", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/endless/jobs?content=true" },
  { name: "Envoy", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/envoy" },
  { name: "EarnIn", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/earnin/jobs?content=true" },
  { name: "FanDuel", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/fanduel/jobs?content=true" },
  { name: "FamPay", provider: "lever", url: "https://api.lever.co/v0/postings/fampay?mode=json" },
  { name: "Forma", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/forma" },
  { name: "Forter", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/forter/jobs?content=true" },
  { name: "Everlaw", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/everlaw/jobs?content=true" },
  { name: "FreeWill", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/freewill" },
  { name: "Galileo", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/galileo/jobs?content=true" },
  { name: "GoCardless", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/gocardless/jobs?content=true" },
  { name: "Fetch", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/fetch/jobs?content=true" },
  { name: "Gainsight", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/gainsight" },
  { name: "GoodRx", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/goodrx" },
  { name: "Glossier", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/glossier/jobs?content=true" },
  { name: "Bounteous", provider: "lever", url: "https://api.lever.co/v0/postings/bounteous?mode=json" },
  { name: "Greenhouse", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/greenhouse/jobs?content=true" },
  { name: "Granola", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/granola" },
  { name: "Gravity", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/gravity" },
  { name: "Guild", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/guild/jobs?content=true" },
  { name: "GoFundMe", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/gofundme/jobs?content=true" },
  { name: "HomeLight", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/homelight/jobs?content=true" },
  { name: "Hologram", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/hologram/jobs?content=true" },
  { name: "Harvey", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/harvey" },
  { name: "Hex", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/hex" },
  { name: "Hive", provider: "lever", url: "https://api.lever.co/v0/postings/hive?mode=json" },
  { name: "Gopuff", provider: "lever", url: "https://api.lever.co/v0/postings/gopuff?mode=json" },
  { name: "Improbable", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/improbable" },
  { name: "Ibotta", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/ibotta" },
  { name: "InfluxData", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/influxdata" },
  { name: "HighRadius", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/highradius/jobs?content=true" },
  { name: "InMobi", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/inmobi/jobs?content=true" },
  { name: "Hudl", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/hudl/jobs?content=true" },
  { name: "ID.me", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/idme/jobs?content=true" },
  { name: "Huntress", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/huntress/jobs?content=true" },
  { name: "Isometric", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/isometric" },
  { name: "JetBrains", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/jetbrains/jobs?content=true" },
  { name: "JFrog", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/jfrog/jobs?content=true" },
  { name: "Human Interest", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/humaninterest/jobs?content=true" },
  { name: "Jellyfish", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/jellyfish" },
  { name: "Jump", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/jump" },
  { name: "Jobber", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/jobber" },
  { name: "Kalshi", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kalshi" },
  { name: "Kargo", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/kargo/jobs?content=true" },
  { name: "Karat", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/karat/jobs?content=true" },
  { name: "Everbridge", provider: "lever", url: "https://api.lever.co/v0/postings/everbridge?mode=json" },
  { name: "KOHO", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/koho" },
  { name: "Kong", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kong" },
  { name: "Lambda", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lambda" },
  { name: "Lemonade", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lemonade" },
  { name: "Leap", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/leap" },
  { name: "Lob", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/lob/jobs?content=true" },
  { name: "Kodiak", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/kodiak/jobs?content=true" },
  { name: "Life360", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/life360/jobs?content=true" },
  { name: "LlamaIndex", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/llamaindex" },
  { name: "Lovable", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/lovable/jobs?content=true" },
  { name: "LogicGate", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/logicgate" },
  { name: "Luno", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/luno/jobs?content=true" },
  { name: "Make", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/make/jobs?content=true" },
  { name: "Lumos", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lumos" },
  { name: "Mapbox", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/mapbox" },
  { name: "Materialize", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/materialize" },
  { name: "Meridian", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/meridian/jobs?content=true" },
  { name: "Mindbody", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/mindbody" },
  { name: "Mattermost", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/mattermost/jobs?content=true" },
  { name: "n8n", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/n8n" },
  { name: "Modus", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/modus" },
  { name: "Mollie", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/mollie" },
  { name: "Nanit", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/nanit/jobs?content=true" },
  { name: "Mindtickle", provider: "lever", url: "https://api.lever.co/v0/postings/mindtickle?mode=json" },
  { name: "Mosaic", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/mosaic" },
  { name: "MyFitnessPal", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/myfitnesspal/jobs?content=true" },
  { name: "Netskope", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/netskope/jobs?content=true" },
  { name: "Nirvana", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/nirvana" },
  { name: "Nylas", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/nylas" },
  { name: "OakNorth", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/oaknorth" },
  { name: "MANTRA", provider: "lever", url: "https://api.lever.co/v0/postings/mantra?mode=json" },
  { name: "Ocrolus", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/ocrolus" },
  { name: "Omni", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/omni" },
  { name: "Paradigm", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/paradigm" },
  { name: "Metabase", provider: "lever", url: "https://api.lever.co/v0/postings/metabase?mode=json" },
  { name: "Overjet", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/overjet" },
  { name: "Paddle", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/paddle" },
  { name: "Parallel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/parallel" },
  { name: "PandaDoc", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pandadoc" },
  { name: "Persona", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/persona" },
  { name: "Pearl", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pearl" },
  { name: "Pleo", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pleo" },
  { name: "Polymarket", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/polymarket" },
  { name: "Polymath", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/polymath" },
  { name: "Propel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/propel" },
  { name: "Protege", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/protege" },
  { name: "Pure", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pure" },
  { name: "Quantcast", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/quantcast" },
  { name: "Qonto", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/qonto" },
  { name: "Quantum", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/quantum" },
  { name: "Quora", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/quora" },
  { name: "Radar", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/radar" },
  { name: "Radiant", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/radiant" },
  { name: "Reach", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/reach" },
  { name: "RevenueCat", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/revenuecat" },
  { name: "Ribbon", provider: "lever", url: "https://api.lever.co/v0/postings/ribbon?mode=json" },
  { name: "Rewind", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/rewind" },
  { name: "Safe", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/safe" },
  { name: "Rise", provider: "lever", url: "https://api.lever.co/v0/postings/rise?mode=json" },
  { name: "Rula", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/rula" },
  { name: "Sable", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sable" },
  { name: "Sardine", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sardine" },
  { name: "Scribe", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/scribe" },
  { name: "Semgrep", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/semgrep" },
  { name: "Rain", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/rain" },
  { name: "Sequence", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sequence" },
  { name: "ServiceTitan", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/servicetitan" },
  { name: "Shift", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/shift" },
  { name: "Sift", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sift" },
  { name: "Shield", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/shield" },
  { name: "Sonder", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sonder" },
  { name: "Spruce", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/spruce" },
  { name: "Silver", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/silver" },
  { name: "Stigg", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/stigg" },
  { name: "Story", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/story" },
  { name: "Stream", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/stream" },
  { name: "Super", provider: "lever", url: "https://api.lever.co/v0/postings/super?mode=json" },
  { name: "Sure", provider: "lever", url: "https://api.lever.co/v0/postings/sure?mode=json" },
  { name: "Sysdig", provider: "lever", url: "https://api.lever.co/v0/postings/sysdig?mode=json" },
  { name: "Tango", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/tango" },
  { name: "Teller", provider: "lever", url: "https://api.lever.co/v0/postings/teller?mode=json" },
  { name: "Terra", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/terra" },
  { name: "Titan", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/titan" },
  { name: "Trulioo", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/trulioo" },
  { name: "Union", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/union" },
  { name: "Up", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/up" },
  { name: "Universe", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/universe" },
  { name: "Vega", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/vega" },
  { name: "Vida", provider: "lever", url: "https://api.lever.co/v0/postings/vida?mode=json" },
  { name: "Vibe", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/vibe" },
  { name: "Wabi", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/wabi" },
  { name: "Wealthsimple", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/wealthsimple" },
  { name: "Wealthfront", provider: "lever", url: "https://api.lever.co/v0/postings/wealthfront?mode=json" },
  { name: "Whop", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/whop" },
  { name: "Writer", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/writer" },
  { name: "WalkMe", provider: "lever", url: "https://api.lever.co/v0/postings/walkme?mode=json" },
  { name: "Zero", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/zero" },
  { name: "Zoe", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/zoe" },
  { name: "2U", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/2u/jobs?content=true" },
  { name: "Alma", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/alma" },
  { name: "Alloy", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/alloy/jobs?content=true" },
  { name: "Apex", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/apex/jobs?content=true" },
  { name: "Altruist", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/altruist/jobs?content=true" },
  { name: "Apptegy", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/apptegy/jobs?content=true" },
  { name: "Anrok", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/anrok" },
  { name: "Aptible", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/aptible" },
  { name: "Arbor", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/arbor" },
  { name: "Arcturus", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/arcturus" },
  { name: "Array", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/array/jobs?content=true" },
  { name: "Arlo", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/arlo" },
  { name: "Artisan", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/artisan" },
  { name: "Assemble", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/assemble" },
  { name: "Astra", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/astra" },
  { name: "Atlas", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/atlas" },
  { name: "Augury", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/augury/jobs?content=true" },
  { name: "Attain", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/attain/jobs?content=true" },
  { name: "Atomic", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/atomic" },
  { name: "Aven", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/aven" },
  { name: "Backbone", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/backbone" },
  { name: "Bastion", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/bastion" },
  { name: "Beamery", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/beamery" },
  { name: "Beyond", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/beyond/jobs?content=true" },
  { name: "BeReal", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/bereal" },
  { name: "Breeze", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/breeze" },
  { name: "Bureau", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/bureau" },
  { name: "BuzzFeed", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/buzzfeed/jobs?content=true" },
  { name: "Camp", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/camp/jobs?content=true" },
  { name: "BridgeBio", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/bridgebio/jobs?content=true" },
  { name: "Candid", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/candid/jobs?content=true" },
  { name: "Caribou", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/caribou/jobs?content=true" },
  { name: "Camber", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/camber" },
  { name: "Capsule", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/capsule" },
  { name: "Career", provider: "lever", url: "https://api.lever.co/v0/postings/career?mode=json" },
  { name: "Castle", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/castle" },
  { name: "Centrifuge", provider: "lever", url: "https://api.lever.co/v0/postings/centrifuge?mode=json" },
  { name: "Capital", provider: "lever", url: "https://api.lever.co/v0/postings/capital?mode=json" },
  { name: "Chalk", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/chalk" },
  { name: "Change", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/change" },
  { name: "Cheddar", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/cheddar/jobs?content=true" },
  { name: "Cherry", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/cherry/jobs?content=true" },
  { name: "Chestnut", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/chestnut" },
  { name: "Chili Piper", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/chilipiper" },
  { name: "Cinder", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/cinder" },
  { name: "Citizen", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/citizen" },
  { name: "Clark", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/clark" },
  { name: "Clearco", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/clearco" },
  { name: "Clear Street", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/clearstreet/jobs?content=true" },
  { name: "Clara", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/clara/jobs?content=true" },
  { name: "Codex", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/codex" },
  { name: "CoinGecko", provider: "lever", url: "https://api.lever.co/v0/postings/coingecko?mode=json" },
  { name: "Cognite", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/cognite/jobs?content=true" },
  { name: "Coast", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/coast/jobs?content=true" },
  { name: "Commons", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/commons" },
  { name: "Company", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/company" },
  { name: "Complete", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/complete" },
  { name: "Concept", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/concept" },
  { name: "Conduct", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/conduct" },
  { name: "Contract", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/contract/jobs?content=true" },
  { name: "Convey", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/convey" },
  { name: "Cube", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/cube" },
  { name: "Dandelion", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/dandelion" },
  { name: "Darwin", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/darwin" },
  { name: "Datafold", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/datafold" },
  { name: "Datarails", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/datarails/jobs?content=true" },
  { name: "DataCamp", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/datacamp/jobs?content=true" },
  { name: "DataGrail", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/datagrail/jobs?content=true" },
  { name: "Databento", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/databento/jobs?content=true" },
  { name: "Dim", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/dim/jobs?content=true" },
  { name: "Dex", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/dex" },
  { name: "Disco", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/disco" },
  { name: "Distill", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/distill" },
  { name: "Domino Data Lab", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/dominodatalab/jobs?content=true" },
  { name: "Drive", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/drive/jobs?content=true" },
  { name: "Doppler", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/doppler" },
  { name: "Double", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/double" },
  { name: "Duet", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/duet" },
  { name: "Dust", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/dust" },
  { name: "Eagle", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/eagle" },
  { name: "Earth", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/earth" },
  { name: "Employ", provider: "lever", url: "https://api.lever.co/v0/postings/employ?mode=json" },
  { name: "Empathy", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/empathy" },
  { name: "Enclave", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/enclave" },
  { name: "Equi", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/equi" },
  { name: "Equip", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/equip" },
  { name: "Escape", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/escape" },
  { name: "Ethena", provider: "lever", url: "https://api.lever.co/v0/postings/ethena?mode=json" },
  { name: "Evolve", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/evolve" },
  { name: "Even", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/even" },
  { name: "Factor", provider: "lever", url: "https://api.lever.co/v0/postings/factor?mode=json" },
  { name: "Fable", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/fable" },
  { name: "Factory", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/factory" },
  { name: "Ferry", provider: "lever", url: "https://api.lever.co/v0/postings/ferry?mode=json" },
  { name: "Fin", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/fin" },
  { name: "Enable", provider: "lever", url: "https://api.lever.co/v0/postings/enable?mode=json" },
  { name: "Flip", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/flip" },
  { name: "Float", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/float" },
  { name: "Flock", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/flock" },
  { name: "Flora", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/flora" },
  { name: "Focus", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/focus" },
  { name: "Formula", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/formula" },
  { name: "Formal", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/formal" },
  { name: "Found", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/found" },
  { name: "Fuse", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/fuse" },
  { name: "Gamma", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/gamma" },
  { name: "Genesis", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/genesis" },
  { name: "Gather", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/gather" },
  { name: "Glow", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/glow" },
  { name: "Glimpse", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/glimpse" },
  { name: "Goose", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/goose/jobs?content=true" },
  { name: "GoDaddy", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/godaddy/jobs?content=true" },
  { name: "Grand", provider: "lever", url: "https://api.lever.co/v0/postings/grand?mode=json" },
  { name: "Gremlin", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/gremlin/jobs?content=true" },
  { name: "Griffin", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/griffin" },
  { name: "Hawk", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/hawk" },
  { name: "HackerRank", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/hackerrank/jobs?content=true" },
  { name: "Haven", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/haven/jobs?content=true" },
  { name: "Harbor", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/harbor" },
  { name: "Harmony", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/harmony" },
  { name: "Handshake", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/handshake" },
  { name: "Hazel", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/hazel/jobs?content=true" },
  { name: "Hedge", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/hedge" },
  { name: "Help", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/help/jobs?content=true" },
  { name: "Hint", provider: "lever", url: "https://api.lever.co/v0/postings/hint?mode=json" },
  { name: "Hook", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/hook/jobs?content=true" },
  { name: "Horizon", provider: "lever", url: "https://api.lever.co/v0/postings/horizon?mode=json" },
  { name: "Honor", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/honor/jobs?content=true" },
  { name: "Human", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/human" },
  { name: "Hover", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/hover/jobs?content=true" },
  { name: "Icon", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/icon" },
  { name: "Impulse", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/impulse" },
  { name: "Indigo", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/indigo/jobs?content=true" },
  { name: "Infinite", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/infinite" },
  { name: "Insight", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/insight/jobs?content=true" },
  { name: "Impact", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/impact/jobs?content=true" },
  { name: "Iris", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/iris/jobs?content=true" },
  { name: "Intro", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/intro" },
  { name: "Inter", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/inter/jobs?content=true" },
  { name: "Island", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/island/jobs?content=true" },
  { name: "Jane", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/jane" },
  { name: "Jigsaw", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/jigsaw" },
  { name: "Juno", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/juno/jobs?content=true" },
  { name: "Journey", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/journey/jobs?content=true" },
  { name: "Ion", provider: "lever", url: "https://api.lever.co/v0/postings/ion?mode=json" },
  { name: "Keen", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/keen/jobs?content=true" },
  { name: "Junction", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/junction" },
  { name: "Junior", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/junior" },
  { name: "Kale", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kale" },
  { name: "Kernel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kernel" },
  { name: "Knock", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/knock/jobs?content=true" },
  { name: "Kite", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kite" },
  { name: "Kin", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kin" },
  { name: "Kit", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kit" },
  { name: "Kiwi", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/kiwi" },
  { name: "Knot", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/knot" },
  { name: "Ladder", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/ladder" },
  { name: "Knit", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/knit/jobs?content=true" },
  { name: "Lap", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lap" },
  { name: "Knight", provider: "smartrecruiters", url: "https://api.smartrecruiters.com/v1/companies/knight/postings" },
  { name: "Lens", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lens" },
  { name: "Level", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/level" },
  { name: "Lift", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/lift/jobs?content=true" },
  { name: "Light", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/light" },
  { name: "Liquid", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/liquid" },
  { name: "Link", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/link/jobs?content=true" },
  { name: "London", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/london/jobs?content=true" },
  { name: "Life", provider: "lever", url: "https://api.lever.co/v0/postings/life?mode=json" },
  { name: "Lotus", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lotus" },
  { name: "Lunar", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lunar" },
  { name: "Lyric", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/lyric" },
  { name: "Lush", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/lush/jobs?content=true" },
  { name: "Mako", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/mako/jobs?content=true" },
  { name: "Mantis", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/mantis/jobs?content=true" },
  { name: "Marble", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/marble" },
  { name: "Method", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/method/jobs?content=true" },
  { name: "Metal", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/metal" },
  { name: "Mesh", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/mesh" },
  { name: "Meadow", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/meadow" },
  { name: "Mill", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/mill/jobs?content=true" },
  { name: "Modern", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/modern/jobs?content=true" },
  { name: "Moment", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/moment" },
  { name: "Moss", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/moss" },
  { name: "New", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/new/jobs?content=true" },
  { name: "Nexus", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/nexus/jobs?content=true" },
  { name: "Nectar", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/nectar" },
  { name: "Novel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/novel" },
  { name: "Norm", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/norm" },
  { name: "Nudge", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/nudge" },
  { name: "Oath", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/oath/jobs?content=true" },
  { name: "Oasis", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/oasis/jobs?content=true" },
  { name: "Oak", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/oak" },
  { name: "Octave", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/octave/jobs?content=true" },
  { name: "Onyx", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/onyx" },
  { name: "Opal", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/opal" },
  { name: "Orbit", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/orbit" },
  { name: "Output", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/output" },
  { name: "Paragon", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/paragon" },
  { name: "Passage", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/passage" },
  { name: "Pencil", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pencil" },
  { name: "Perk", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/perk" },
  { name: "Phoenix", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/phoenix" },
  { name: "Phase", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/phrase" },
  { name: "Pattern", provider: "lever", url: "https://api.lever.co/v0/postings/pattern?mode=json" },
  { name: "Pivot", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pivot" },
  { name: "Plain", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/plain" },
  { name: "Patch", provider: "lever", url: "https://api.lever.co/v0/postings/patch?mode=json" },
  { name: "Plasma", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/plasma" },
  { name: "Plot", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/plot" },
  { name: "Plume", provider: "lever", url: "https://api.lever.co/v0/postings/plume?mode=json" },
  { name: "Polar", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/polar" },
  { name: "Porter", provider: "lever", url: "https://api.lever.co/v0/postings/porter?mode=json" },
  { name: "Post", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/post" },
  { name: "Posh", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/posh" },
  { name: "Primary", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/primary" },
  { name: "Prism", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/prism" },
  { name: "Promise", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/promise" },
  { name: "Prompt", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/prompt" },
  { name: "Proof", provider: "lever", url: "https://api.lever.co/v0/postings/proof?mode=json" },
  { name: "Pulse", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pulse" },
  { name: "Proper", provider: "lever", url: "https://api.lever.co/v0/postings/proper?mode=json" },
  { name: "Sail", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sail" },
  { name: "Scarlet", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/scarlet" },
  { name: "Savvy", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/savvy" },
  { name: "Seed", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/seed/jobs?content=true" },
  { name: "Share", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/share" },
  { name: "Shelf", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/shelf" },
  { name: "Shepherd", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/shepherd" },
  { name: "Slate", provider: "lever", url: "https://api.lever.co/v0/postings/slate?mode=json" },
  { name: "Skip", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/skip" },
  { name: "Slide", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/slide" },
  { name: "Socket", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/socket/jobs?content=true" },
  { name: "Slice", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/slice/jobs?content=true" },
  { name: "Source", provider: "lever", url: "https://api.lever.co/v0/postings/source?mode=json" },
  { name: "Sonic", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/sonic/jobs?content=true" },
  { name: "Space", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/space/jobs?content=true" },
  { name: "Speak", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/speak" },
  { name: "Special", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/special" },
  { name: "Span", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/span" },
  { name: "Sphere", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sphere" },
  { name: "Spiral", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/spiral" },
  { name: "Squad", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/squad/jobs?content=true" },
  { name: "Stable", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/stable" },
  { name: "Spin", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/spin/jobs?content=true" },
  { name: "Spur", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/spur" },
  { name: "Stand", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/stand" },
  { name: "Step", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/step/jobs?content=true" },
  { name: "Steel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/steel" },
  { name: "Stage", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/stage/jobs?content=true" },
  { name: "Strike", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/strike/jobs?content=true" },
  { name: "Sunset", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/sunset/jobs?content=true" },
  { name: "Summer", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/summer/jobs?content=true" },
  { name: "Subject", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/subject" },
  { name: "Surface", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/surface/jobs?content=true" },
  { name: "Sunday", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sunday" },
  { name: "Swan", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/swan" },
  { name: "Swap", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/swap" },
  { name: "System", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/system/jobs?content=true" },
  { name: "Symphony", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/symphony/jobs?content=true" },
  { name: "Syntax", provider: "lever", url: "https://api.lever.co/v0/postings/syntax?mode=json" },
  { name: "Talent", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/talent/jobs?content=true" },
  { name: "Tenant", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/tenant/jobs?content=true" },
  { name: "Tempo", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/tempo/jobs?content=true" },
  { name: "Harvey", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/harvey" },
  { name: "Texture", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/texture" },
  { name: "Thorn", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/thorn/jobs?content=true" },
  { name: "Tiger", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/tiger" },
  { name: "Tight", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/tight" },
  { name: "Sierra", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sierra" },
  { name: "Text", provider: "lever", url: "https://api.lever.co/v0/postings/text?mode=json" },
  { name: "Town", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/town" },
  { name: "Turbo", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/turbo" },
  { name: "Tulip", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/tulip/jobs?content=true" },
  { name: "Ultra", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/ultra" },
  { name: "Unlock", provider: "greenhouse", url: "https://boards-api.greenhouse.io/v1/boards/unlock/jobs?content=true" },
  { name: "Until", provider: "lever", url: "https://api.lever.co/v0/postings/until?mode=json" },
  { name: "Valid", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/valid" },
  { name: "Vanilla", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/vanilla" },
  { name: "Cognition", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/cognition" },
  { name: "Unusual", provider: "lever", url: "https://api.lever.co/v0/postings/unusual?mode=json" },
  { name: "Decagon", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/decagon" },
  { name: "Clay", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/claylabs" },
  { name: "Weave", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/weave" },
  { name: "Wheel", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/wheel" },
  { name: "When", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/when" },
  { name: "Magic", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/magic" },
  { name: "Sardine", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/sardine" },
  { name: "Bland AI", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/bland" },
  { name: "Braintrust", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/braintrust" },
  { name: "Thales", provider: "smartrecruiters", url: "https://api.smartrecruiters.com/v1/companies/thales/postings" },
  { name: "Continental", provider: "smartrecruiters", url: "https://api.smartrecruiters.com/v1/companies/continental/postings" },
  { name: "Pika", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/pika" },
  { name: "Brigit", provider: "ashby", url: "https://api.ashbyhq.com/posting-api/job-board/brigit" },
];

export const remoteBoardNames = [
  'Remotive',
  'Jobicy',
  'Working Nomads',
  'RemoteOK',
  'We Work Remotely',
  'Himalayas',
  'Arbeitnow',
  'Canva',
  'Alorica',
  'Ubisoft',
  'Sutherland',
  'Bosch',
];

export function externalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

function plain(value) {
  return typeof value === 'string' ? value.trim().slice(0, 30000) : '';
}

let entityDecoder;
export function decodePostingText(value) {
  if (typeof value !== 'string') return '';
  let result = value;
  if (typeof document !== 'undefined' && /&(?:#[0-9]+|#x[\da-f]+|[a-z][a-z\d]+);/i.test(result)) {
    entityDecoder ||= document.createElement('textarea');
    // Decode entities as text, including double-encoded feed excerpts. Escaping literal tags keeps them as text.
    for (let pass = 0; pass < 2; pass++) {
      entityDecoder.innerHTML = result.replace(/</g, '&lt;');
      const decoded = entityDecoder.value;
      if (decoded === result) break;
      result = decoded;
    }
  }
  return result.replace(/\u00a0/g, ' ');
}

function htmlText(value) {
  let input = plain(value);
  if (!input) return '';
  const template = document.createElement('template');
  if (/&lt;\/?[a-z]/i.test(input)) {
    template.innerHTML = input;
    input = template.content.textContent;
  }
  template.innerHTML = input
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '• ')
    .replace(/<\/(?:div|p|li|ul|ol|h[1-6]|tr)>/gi, '\n');
  template.content.querySelectorAll('script,style,iframe,object,noscript').forEach(node => node.remove());
  let decoded = template.content.textContent || '';
  if (/&(?:nbsp|amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/i.test(decoded)) {
    template.innerHTML = decoded;
    decoded = template.content.textContent || decoded;
  }
  return plain(
    decoded
      .replace(/\u00a0/g, ' ')
      .replace(/[^\S\n]+/g, ' ')
      .replace(/\n[ \t]+/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
  );
}

function normalize(raw, feed) {
  const base = { company: feed.name, source: feed.name, feedKey: feed.url };
  if (feed.provider === 'lever') {
    const categories = raw.categories ?? {};
    const allLocations = Array.isArray(categories.allLocations) ? categories.allLocations : [];
    const locations = [...new Set([...allLocations, categories.location].filter(Boolean))];
    const sections = Array.isArray(raw.lists)
      ? raw.lists.map(item => [plain(item.text), htmlText(item.content)].filter(Boolean).join('\n'))
      : [];
    return {
      ...base,
      id: feed.provider + ':' + raw.id,
      title: raw.text,
      location: locations.join(' · '),
      country: raw.country,
      workplace: raw.workplaceType,
      kind: categories.commitment,
      department: categories.department || categories.team,
      date: raw.createdAt,
      dateLabel: 'Listing created',
      url: raw.hostedUrl,
      applyUrl: raw.applyUrl,
      description: [plain(raw.descriptionPlain) || htmlText(raw.description), ...sections, plain(raw.additionalPlain)]
        .filter(Boolean)
        .join('\n\n'),
    };
  }
  if (feed.provider === 'ashby') {
    const extra = Array.isArray(raw.secondaryLocations) ? raw.secondaryLocations.map(place => place.location) : [];
    return {
      ...base,
      id: feed.provider + ':' + raw.id,
      title: raw.title,
      location: [raw.location, ...extra].filter(Boolean).join(' · '),
      workplace: raw.workplaceType || (raw.isRemote ? 'Remote' : ''),
      kind: raw.employmentType,
      department: raw.department,
      date: raw.publishedAt,
      dateLabel: 'Published',
      url: raw.jobUrl,
      applyUrl: raw.applyUrl,
      description: plain(raw.descriptionPlain) || htmlText(raw.descriptionHtml),
    };
  }
  return {
    ...base,
    id: feed.provider + ':' + raw.id,
    title: raw.title,
    location: raw.location?.name,
    department: raw.departments?.map(item => item.name).filter(Boolean).join(', '),
    date: raw.first_published,
    dateLabel: 'First published',
    url: raw.absolute_url,
    description: htmlText(raw.content),
  };
}

export async function loadFeed(feed, fetcher = fetch) {
  const response = await fetcher(feed.url, { signal: AbortSignal.timeout(3500), credentials: 'omit', cache: 'default' });
  if (!response.ok) throw new Error('Job feed returned ' + response.status);
  const data = await response.json();
  const items = feed.provider === 'lever' ? data : feed.provider === 'smartrecruiters' ? data.content : data.jobs;
  if (!Array.isArray(items)) throw new Error('Unexpected job feed format');
  const checkedAt = Date.now();
  return items
    .filter(raw => raw?.id && raw.isListed !== false)
    .map(raw => normalize(raw, feed))
    .filter(
      job =>
        typeof job.title === 'string' &&
        job.title.trim() &&
        externalUrl(job.url)
    )
    .map(job => ({
      ...job,
      checkedAt,
      title: job.title.trim(),
      location: plain(job.location) || 'Location not listed',
      workplace: plain(job.workplace),
      kind: plain(job.kind),
      date: new Date(job.date ?? NaN).getTime() || null,
      url: externalUrl(job.url),
      applyUrl: externalUrl(job.applyUrl),
    }));
}

export async function loadRemoteBoards(fetcher = fetch) {
  const response = await fetcher('/api/feeds', { signal: AbortSignal.timeout(15000), cache: 'no-cache' });
  const type = response.headers.get('content-type') || '';
  if (!response.ok || !type.includes('application/json')) {
    return { sources: [], jobs: [] };
  }
  const data = await response.json();
  if (!data?.ok || !Array.isArray(data.jobs)) {
    return { sources: [], jobs: [] };
  }
  const sources = Array.isArray(data.sources) ? data.sources : [];
  const verified = new Set(sources.filter(source => source.ok).map(source => source.name));
  const checkedAt = Date.now();
  const jobs = data.jobs
    .filter(raw => raw?.id && typeof raw.title === 'string' && raw.title.trim() && externalUrl(raw.url))
    .map(raw => ({
      ...raw,
      feedKey: 'remote:' + raw.source,
      checkedAt: verified.has(raw.source) ? checkedAt : 0,
      title: raw.title.trim(),
      description: decodePostingText(raw.description),
      location: plain(raw.location) || 'Location not listed',
      workplace: plain(raw.workplace),
      kind: plain(raw.kind),
      date: typeof raw.date === 'number' && Number.isFinite(raw.date) ? raw.date : null,
      url: externalUrl(raw.url),
      applyUrl: externalUrl(raw.applyUrl || raw.url),
    }));
  return {
    sources,
    jobs,
  };
}

export function formatCompactLocation(location, maxShown = 2) {
  const parts = String(location || '')
    .split(/\s*[·|]\s*/)
    .map(part => part.trim())
    .filter(Boolean);
  if (!parts.length) return { short: 'Location not listed', extraCount: 0, all: [] };
  const phFirst = [...parts].sort((a, b) => {
    const aPh = /philippines|manila|quezon|makati|cebu|davao|remote/i.test(a) ? 0 : 1;
    const bPh = /philippines|manila|quezon|makati|cebu|davao|remote/i.test(b) ? 0 : 1;
    return aPh - bPh;
  });
  const shown = phFirst.slice(0, maxShown);
  const extraCount = Math.max(0, phFirst.length - shown.length);
  return {
    short: extraCount ? `${shown.join(' · ')} (+${extraCount})` : shown.join(' · '),
    extraCount,
    all: phFirst,
  };
}

const payCurrency = String.raw`(?:[₱$€£]|\b(?:PHP|USD|EUR|GBP|AUD|CAD|SGD)\b)`;
const payAmount = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[ \t]*[kK])?(?![\w]|[,.]\d)`;
const payPeriod = String.raw`(?:hours?|hrs?|days?|daily|weeks?|wks?|months?|mos?|years?|yrs?|annum)`;
const payPattern = new RegExp([
  String.raw`(?<currency>${payCurrency})[ \t]*(?<amount>${payAmount})`,
  String.raw`(?:[ \t]*(?:[-–—]|to)[ \t]*(?:${payCurrency}[ \t]*)?${payAmount})?`,
  String.raw`(?:[ \t]+(?<unitCurrency>PHP|USD|EUR|GBP|AUD|CAD|SGD)\b)?`,
  String.raw`(?:[ \t]*(?:per[ \t]+|\/[ \t]*)(?<period>${payPeriod})\b)?`,
].join(''), 'gi');

function findCompensation(description) {
  const text = String(description || '');
  let best = null;
  for (const match of text.matchAll(payPattern)) {
    const before = text.slice(Math.max(0, match.index - 100), match.index);
    const after = text.slice(match.index + match[0].length);
    const afterNear = after.slice(0, 75);
    const context = before.split(/(?<=[.!?])\s+/).at(-1);
    const nearWindow = `${context} ${match[0]} ${afterNear.split(/[.!?\n]/)[0] || ''}`;
    if (/\b(?:stipend|allowance|reimbursement|internet|wi-?fi|co-?working|wellness|gym|fitness|learning|education\s+budget|equipment|home[\s-]office|referral|gift\s+card|voucher|sign-?on|signing\s+bonus)\b/i.test(nearWindow)) {
      continue;
    }
    const salaryContext = /\b(?:base salary|salary|wage|pay|compensation|hourly rate|monthly rate)\b/i.test(context);
    const differentAmount = /\b(?:raised|funding|revenue|commission on deals|valuation)\b[^.!?]{0,54}$/i.test(context);
    if (differentAmount && !match.groups.period) continue;
    const cur = (match.groups.unitCurrency || match.groups.currency || '').toUpperCase();
    const isForeign = /^(?:\$|USD|€|EUR|£|GBP|AUD|CAD|SGD)$/.test(cur);
    let numVal = Number(String(match.groups.amount || '').replace(/[,\sk]/gi, '')) || 0;
    if (/k$/i.test(String(match.groups.amount || '').trim())) numVal *= 1000;
    const per = String(match.groups.period || '').toLowerCase();
    if (isForeign) {
      if (/^(?:yr|year|annum)/.test(per) && numVal < 2000) continue;
      if (/^(?:mo|month)/.test(per) && numVal < 250) continue;
      if (!per && numVal < 350 && !salaryContext) continue;
    }
    const score = (salaryContext ? 2 : 0) + (match.groups.period ? 4 : 0);
    if (best && best.score >= score) continue;
    const commission = after.match(/^[ \t]*(?:\+|plus)[ \t]*(?:\d+(?:\.\d+)?%[ \t]+)?commission\b(?:[ \t]+on[ \t]+deals[ \t]*>[ \t]*[$₱€£][ \t]*[\d,]+(?:\.\d+)?)?/i)?.[0] || '';
    best = { ...match.groups, raw: (match[0] + commission).trim(), score };
  }
  return best;
}

export function extractCompensation(description) {
  return findCompensation(description)?.raw || '';
}

export function isAtsNoiseLine(line) {
  const trimmed = String(line || '').trim();
  if (!trimmed || trimmed.length < 3) return true;
  if (/^#LI-[A-Z0-9_-]+$/i.test(trimmed)) return true;
  if (/^(?:vendor type|requisition id|req id|job id|posting id|external id)\s*[:–-]?\s*\S*$/i.test(trimmed)) return true;
  return false;
}

const roleGroups = [
  ['Data Annotation', /annotat|labeling|labelling|ai train|data collection|search evaluation|model evaluat/gi],
  ['Audio Annotation', /audio|speech.to.text|voice biometric/gi],
  ['Data Quality Analyst', /quality assurance|quality checks|data quality|data validat|\bqa\b/gi],
  ['Transcription', /transcri|transcrib/gi],
  ['IT Support', /it support|help\s?desk|service desk|hardware|troubleshoot|network support/gi],
  ['Software Developer', /developer|software engineer|web development|javascript|\breact\b/gi],
  ['Data Analyst', /data analy|business intelligen|power bi|\bsql\b|tableau/gi],
  ['Customer Support', /customer (?:service|support)|contact cent(?:er|re)|\bbpo\b/gi],
  ['Virtual Assistant', /virtual assistant|administrative assistant|office administration/gi],
  ['Graphic Designer', /graphic design|illustrat|photoshop|branding/gi],
  ['Bookkeeping', /bookkeep|accounting|accounts payable|quickbooks/gi],
  ['Digital Marketing', /digital marketing|\bseo\b|social media market|google ads/gi],
];

const ignoredWords = new Set(
  'about above across after also and application apply are before both can candidate candidates company could description during each education employees employer employment experience for from have hiring here into job jobs join location looking make more most name offer other our people position provide qualifications related required requirements responsibilities role skills some such than that the their them then there these they this title under use using want was were what when where which who will with within work working would years you your city philippines remote manila global worldwide'.split(
    ' '
  )
);

function words(text) {
  return (text.toLowerCase().match(/[a-z][a-z0-9+#-]{1,}/g) || []).map(word =>
    word.length <= 3 || /(?:ss|us|is)$/i.test(word) ? word : word.replace(/s$/, '')
  );
}

function usefulWords(text) {
  return [...new Set(words(text).filter(word => word.length >= 3 && !ignoredWords.has(word)))];
}

function groupCount(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

export function resumeProfile(resume) {
  if (!resume?.trim()) return null;
  const groups = roleGroups
    .map(([label, pattern]) => ({ label, pattern, strength: groupCount(resume, pattern) }))
    .filter(group => group.strength > 0)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 4);
  const terms = usefulWords(resume);
  return { groups, terms };
}

export function analyzeJobFit(job, profile) {
  if (!profile) return null;
  const jobTerms = usefulWords(`${job.title || ''} ${job.description || ''}`);
  const termSet = new Set(profile.terms);
  const matched = jobTerms.filter(term => termSet.has(term)).slice(0, 6);
  const missing = jobTerms.filter(term => !termSet.has(term) && term.length >= 4).slice(0, 5);
  const rawScore = resumeScore(job, profile);
  const pct = Math.min(98, Math.max(12, Math.round(rawScore * 2.1)));
  return { score: rawScore, pct, matched, missing };
}

const PH_SEARCH_ALIASES = new Map([
  ['va', ['virtual assistant', 'executive assistant', 'administrative assistant']],
  ['ea', ['executive assistant', 'virtual assistant']],
  ['csr', ['customer support', 'customer service', 'client support']],
  ['tsr', ['technical support', 'helpdesk', 'it support', 'service desk']],
  ['qa', ['quality assurance', 'quality control', 'evaluator', 'test engineer']],
  ['bdr', ['business development representative', 'appointment setter', 'outbound sales']],
  ['sdr', ['sales development representative', 'business development representative']],
  ['smm', ['social media manager', 'community manager', 'content strategist']],
  ['rater', ['data annotator', 'ai trainer', 'search quality', 'evaluator']],
  ['ai rater', ['data annotator', 'ai trainer', 'search quality', 'llm evaluator']],
  ['bookkeeper', ['bookkeeping', 'quickbooks', 'xero', 'accounting']],
]);

export function expandPhSearchAliases(rawQuery) {
  const key = String(rawQuery || '').trim().toLowerCase();
  return PH_SEARCH_ALIASES.get(key) || [];
}

function keywordScore(job, keyword, searchScope) {
  if (!keyword) return 1;
  const aliasCandidates = expandPhSearchAliases(keyword);
  if (aliasCandidates.length) {
    let bestAlias = 0;
    for (const alt of aliasCandidates) {
      bestAlias = Math.max(bestAlias, keywordScoreSingle(job, alt, searchScope));
    }
    return Math.max(keywordScoreSingle(job, keyword, searchScope), bestAlias);
  }
  return keywordScoreSingle(job, keyword, searchScope);
}

function keywordScoreSingle(job, keyword, searchScope) {
  const trimmedKw = String(keyword || '').trim();
  const regexMatch = trimmedKw.match(/^\/(.{1,120})\/([i]?)$/);
  if (regexMatch) {
    try {
      const rx = new RegExp(regexMatch[1], 'i');
      if (searchScope === 'title') return rx.test(job.title || '') ? 16 : 0;
      if (searchScope === 'employer') return rx.test(job.company || '') ? 16 : 0;
      if (searchScope === 'skill') return rx.test(job.description || '') ? 16 : 0;
      if (rx.test(job.title || '')) return 16;
      if (rx.test(job.company || '')) return 10;
      return rx.test(job.description || '') ? 6 : 0;
    } catch {
      return 0;
    }
  }
  const phrases = [];
  const wildcards = [];
  const stripped = String(keyword)
    .replace(/"([^"]+)"/g, (_, ph) => {
      const clean = ph.trim().toLowerCase();
      if (clean) phrases.push(clean);
      return ' ';
    })
    .replace(/(^|\s)([\p{L}\p{N}+#]{2,})\*(?=\s|$)/gu, (_, lead, prefix) => {
      wildcards.push(prefix.toLowerCase());
      return lead || ' ';
    })
    .trim();
  const scopeText = searchScope === 'title'
    ? String(job.title || '')
    : searchScope === 'employer'
      ? String(job.company || '')
      : searchScope === 'skill'
        ? String(job.description || '')
        : `${job.title || ''} ${job.company || ''} ${job.description || ''}`;
  const lowerScope = scopeText.toLowerCase();
  if (phrases.length && !phrases.every(ph => lowerScope.includes(ph))) return 0;
  const tokenize = text => String(text || '').toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#]*/gu) || [];
  if (wildcards.length) {
    const scopeTokens = tokenize(scopeText);
    if (!wildcards.every(prefix => scopeTokens.some(tok => tok.startsWith(prefix)))) return 0;
  }
  if (!stripped) {
    if (wildcards.length) {
      if (['title', 'employer', 'skill'].includes(searchScope)) return 16;
      const titleTokens = tokenize(job.title);
      if (wildcards.every(prefix => titleTokens.some(tok => tok.startsWith(prefix)))) return 16;
      const coTokens = tokenize(job.company);
      if (wildcards.every(prefix => coTokens.some(tok => tok.startsWith(prefix)))) return 8;
      return 6;
    }
    return phrases.length ? 16 : 1;
  }
  if (['title', 'employer', 'skill'].includes(searchScope)) {
    const fields = { title: job.title, employer: job.company, skill: job.description };
    const query = tokenize(stripped);
    const available = new Set(tokenize(fields[searchScope]));
    return (!query.length || query.every(term => available.has(term))) ? 16 : 0;
  }
  const title = job.title.toLowerCase();
  const content = job.description.toLowerCase();
  const lowStripped = stripped.toLowerCase();
  if (/^(?:or|and|not)$/i.test(lowStripped)) return phrases.length ? 14 : 0;
  const escStripped = lowStripped.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const boundaryRe =
    lowStripped.length <= 3
      ? new RegExp(`(?:^|[^\\p{L}\\p{N}])${escStripped}(?=$|[^\\p{L}\\p{N}])`, 'iu')
      : new RegExp(`(?:^|[^\\p{L}\\p{N}])${escStripped}`, 'iu');
  if (boundaryRe.test(title)) return 16;
  if (lowStripped.length >= 3 && boundaryRe.test(String(job.company || ''))) return 8;
  const known = roleGroups.find(([label]) => label.toLowerCase() === lowStripped);
  if (known) {
    if (groupCount(title, known[1])) return 12;
    if (groupCount(content, known[1])) return 4;
  }
  const terms = usefulWords(stripped);
  if (!terms.length) return phrases.length ? 14 : 0;
  const titleWords = new Set(words(title));
  const descriptionWords = new Set(words(content));
  if (terms.every(term => titleWords.has(term))) return 10;
  if (terms.every(term => titleWords.has(term) || descriptionWords.has(term))) return 3;
  return 0;
}

const foreignLanguagePattern =
  /\b(estonian|german|french|spanish|japanese|korean|mandarin|cantonese|arabic|portuguese|italian|dutch|polish|russian|turkish|vietnamese|thai|indonesian|bahasa|hindi|swedish|norwegian|danish|finnish|czech|hungarian|romanian|greek|hebrew|ukrainian|urdu|bengali|tamil|telugu)\b/i;

const jobContentWordsCache = new WeakMap();
const jobTitleWordsCache = new WeakMap();

function resumeScore(job, profile) {
  if (!profile) return 0;
  let title = jobTitleWordsCache.get(job);
  if (!title) {
    title = new Set(usefulWords(job.title));
    jobTitleWordsCache.set(job, title);
  }
  let content = jobContentWordsCache.get(job);
  if (!content) {
    content = new Set(usefulWords(String(job.description || '').slice(0, 3200)));
    jobContentWordsCache.set(job, content);
  }
  const titleTerms = profile.terms.filter(term => title.has(term));
  const contentTerms = profile.terms.filter(term => content.has(term) && !title.has(term));
  const roleMatches = profile.groups.map(group => {
    const relevance = groupCount(job.title, group.pattern) ? 10 : groupCount(job.description, group.pattern) ? 3 : 0;
    return relevance * Math.min(group.strength, 4);
  });
  let total = Math.max(0, ...roleMatches) + titleTerms.length * 5 + Math.min(contentTerms.length, 8);
  const langMatch = String(job.title || '').match(foreignLanguagePattern);
  if (langMatch && !profile.terms.includes(langMatch[1].toLowerCase())) {
    total = Math.min(total, 6);
  }
  return total;
}

const countryPattern =
  /\b(philippines|filipino|manila|quezon city|makati|pasig|taguig|mandaluyong|cebu|davao|pampanga|iloilo|muntinlupa|parañaque|ncr|caloocan|marikina|batangas|laguna|bacolod|alabang|pasay|baguio|cavite|angeles city)\b/i;
const regionPattern = /\b(worldwide|globally|global|anywhere|apac|asia.pacific|southeast asia)\b/i;

const remoteWorkPattern = /\b(?:remote|work from home|wfh)\b/i;
const officeWorkPattern = /\b(?:on[\s-]?site|hybrid|in[\s-]?office|in[\s-]?person)\b/i;

function hasOfficeWorkplace(workplace) {
  return officeWorkPattern.test(workplace) && !remoteWorkPattern.test(workplace);
}

export function isRemoteJob(job) {
  const workplace = plain(job.workplace);
  if (hasOfficeWorkplace(workplace)) return false;
  return remoteWorkPattern.test(`${workplace} ${job.location || ''} ${job.title || ''}`);
}

export function formatJobLocation(job, maxShown = 2) {
  const workLabel = plain(job.workplace);
  const workplace = /^(?:remote|hybrid|onsite)$/i.test(workLabel)
    ? workLabel[0].toUpperCase() + workLabel.slice(1).toLowerCase()
    : workLabel || (isRemoteJob(job) ? 'Remote' : '');
  let location = plain(job.location);
  if (hasOfficeWorkplace(workplace)) {
    location = /^remote\s*·\s*worldwide$/i.test(location)
      ? ''
      : location.split(/\s*[·|]\s*/).filter(part => !/^(?:remote|work from home|wfh)$/i.test(part)).join(' · ');
  }
  const formatted = formatCompactLocation(location, maxShown);
  const hasWorkplace = formatted.short.toLowerCase().includes(workplace.toLowerCase())
    || (remoteWorkPattern.test(workplace) && remoteWorkPattern.test(formatted.short));
  return { ...formatted, workplace: hasWorkplace ? '' : workplace };
}

function locationMatches(job, location) {
  if (location === 'Anywhere') return true;
  const place = job.location || '';
  const remote = isRemoteJob(job);
  const ph = job.country === 'PH' || countryPattern.test(place);
  const broadRemote = remote && regionPattern.test(place);
  if (location === 'Remote') return remote && (ph || broadRemote);
  if (location === 'Quezon City') return /\bquezon city\b/i.test(place);
  if (location === 'Metro Manila') {
    return /\b(manila|ncr|quezon city|makati|pasig|taguig|mandaluyong|muntinlupa|parañaque|caloocan|marikina|alabang|pasay)\b/i.test(place);
  }
  return ph || broadRemote;
}

export function parseCompensationPhp(description) {
  const pay = findCompensation(description);
  if (!pay) return null;
  const currency = (pay.unitCurrency || pay.currency).toUpperCase();
  const multiplier = { '$': 58, USD: 58, '€': 62, EUR: 62, '£': 73, GBP: 73, AUD: 38, CAD: 42, SGD: 43, '₱': 1, PHP: 1 }[currency];
  if (!multiplier) return null;
  let amount = Number(pay.amount.replace(/[,\sk]/gi, ''));
  if (/k$/i.test(pay.amount)) amount *= 1000;
  const period = pay.period?.toLowerCase() || '';
  const isHourly = /^(?:hr|hour)/.test(period);
  const isDaily = /^(?:day|daily)/.test(period);
  const isWeekly = /^(?:wk|week)/.test(period);
  const isAnnual = /^(?:yr|year|annum)/.test(period) || (!period && multiplier > 1 && amount >= 15000);
  if (isHourly) amount *= 160;
  else if (isDaily) amount *= 22;
  else if (isWeekly) amount *= 4.33;
  else if (isAnnual) amount /= 12;
  const phpMonthly = Math.round(amount * multiplier);
  return Number.isFinite(phpMonthly) && phpMonthly >= 3000 ? { raw: pay.raw, phpMonthly } : null;
}

export function estimatePhTakeHome(grossPhp) {
  const gross = Math.max(0, Math.round(Number(grossPhp) || 0));
  if (!gross) return null;
  const freelanceTax = Math.max(0, Math.round((gross - 20833) * 0.08));
  const freelanceNet = Math.max(0, gross - freelanceTax);

  const sss = Math.min(1350, Math.round(gross * 0.045));
  const philhealth = Math.min(2500, Math.round(gross * 0.025));
  const pagibig = 200;
  const contrib = sss + philhealth + pagibig;
  const taxable = Math.max(0, gross - contrib);
  let wTax = 0;
  if (taxable > 166667) wTax = 33541 + (taxable - 166667) * 0.3;
  else if (taxable > 66667) wTax = 8541 + (taxable - 66667) * 0.25;
  else if (taxable > 33333) wTax = 1875 + (taxable - 33333) * 0.2;
  else if (taxable > 20833) wTax = (taxable - 20833) * 0.15;
  wTax = Math.round(wTax);

  return {
    grossPhp: gross,
    freelanceTax,
    freelanceNet,
    regularDeductions: contrib + wTax,
    regularNet: Math.max(0, gross - contrib - wTax),
  };
}

export function analyzeJobFlags(job, now = Date.now()) {
  const flags = [];
  const text = `${job?.title || ''} ${job?.description || ''}`;
  if (/(?:t\.me\/|telegram\s*(?:only|id|@)|whatsapp\s*(?:only|number)|viber\s*(?:only|number)|signal\s*(?:only|id)|dm\s+on\s+telegram)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Messaging-only hiring', detail: 'Mentions Telegram/WhatsApp/Viber contact — verify official company domain before sharing IDs.' });
  }
  if (/(?:send\s+(?:your\s+)?(?:cv|resume|application)\s+to\s+[a-z0-9._%+-]+@(?:gmail|yahoo|hotmail|outlook)\.com)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Personal email recruiter', detail: 'Uses a free personal email (@gmail/@yahoo) for applications — confirm recruiter identity on LinkedIn.' });
  }
  if (/(?:registration fee|training fee|pay for training|equipment deposit|security deposit|processing fee|buy your own equipment|wire transfer|crypto wallet|paid in usdt only)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Fee / Payment red flag', detail: 'Mentions an upfront fee, deposit, or crypto/wire payment — legitimate employers never charge applicants.' });
  }
  if (/(?:unpaid test|unpaid trial|unpaid assessment|free sample work)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Unpaid test work', detail: 'Mentions an unpaid trial or sample task.' });
  }
  if (/(?:100%\s*commission|commission[- ]only|no base salary|unpaid internship)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Commission / Unpaid role', detail: 'Listed as commission-only or unpaid — confirm fixed base compensation before applying.' });
  }
  if (/\b(?:us\s+citizens?\s+only|w-?2\s+only|must\s+have\s+ssn|authorized\s+to\s+work\s+in\s+the\s+united\s+states\s+without\s+sponsorship)\b/i.test(text)) {
    flags.push({ level: 'warn', label: 'US work-auth restriction', detail: 'Mentions US W-2 / citizenship / work authorization — likely closed to PH contractors.' });
  }
  if (job?.date > 0 && now - job.date > 45 * 86400000) {
    const daysOld = Math.floor((now - job.date) / 86400000);
    const label = daysOld >= 60 ? 'Stale 60d+ (Ghost risk)' : 'Stale 45d+ (Ghost risk)';
    flags.push({ level: 'info', label, detail: `Listed ${daysOld} days ago — check if still actively hiring.` });
  }
  return flags;
}

export function collapseMultiCityDuplicates(jobs) {
  if (!Array.isArray(jobs) || jobs.length < 2) return jobs || [];
  const normKey = v => String(v || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const buckets = new Map();
  const result = [];
  for (const job of jobs) {
    const co = normKey(job?.company);
    const ti = normKey(job?.title);
    if (!co || !ti || job?.source === 'Pasted posting') {
      result.push(job);
      continue;
    }
    const key = `${co}::${ti}`;
    const existing = buckets.get(key);
    if (!existing) {
      const clone = { ...job };
      buckets.set(key, clone);
      result.push(clone);
      continue;
    }
    // Merge extra city/country location into existing card
    const prevLocs = String(existing.location || '').split(/\s*·\s*/).filter(Boolean);
    for (const part of String(job.location || '').split(/\s*·\s*/).filter(Boolean)) {
      if (!prevLocs.some(l => l.toLowerCase() === part.toLowerCase())) prevLocs.push(part);
    }
    if (prevLocs.length) existing.location = prevLocs.join(' · ');
    if ((job.date || 0) > (existing.date || 0)) existing.date = job.date;
    if ((job.description || '').length > (existing.description || '').length) {
      existing.description = job.description;
    }
    existing.postingSources = [
      ...(existing.postingSources || [{ id: existing.id, name: existing.source, url: existing.url, applyUrl: existing.applyUrl }]),
      ...(job.postingSources || [{ id: job.id, name: job.source, url: job.url, applyUrl: job.applyUrl }]),
    ];
    existing.mergedSlotCount = (existing.mergedSlotCount || 1) + 1;
  }
  return result;
}

export function dedupeJobs(jobs) {
  return collapseMultiCityDuplicates(mergeListings(jobs));
}

export function matchesTimezone(job, timezone) {
  if (!timezone || timezone === 'all') return true;
  const text = `${job.location || ''} ${job.title || ''} ${job.description || ''}`;
  if (timezone === 'apac') return /\b(philippines|manila|apac|asia|sea|southeast asia|singapore|australia|gmt\+8|pht|jst)\b/i.test(text);
  if (timezone === 'us-eu') return /\b(us|usa|est|pst|cst|mst|americas|europe|emea|uk|cet|utc|overlap)\b/i.test(text);
  if (timezone === 'async') return /\b(async|asynchronous|worldwide|anywhere|global|flexible hours)\b/i.test(text);
  return true;
}

export function matchesLevel(job, level) {
  if (!level || level === 'all') return true;
  const text = `${job.title || ''} ${job.description || ''}`;
  if (level === 'entry') return /\b(entry|junior|jr\.?|associate|intern|trainee|no experience|fresh grad)\b/i.test(text);
  if (level === 'mid') return !/\b(senior|sr\.?|staff|principal|lead|director|vp|head of|intern)\b/i.test(text) || /\bmid[- ]?level|intermediate\b/i.test(text);
  if (level === 'senior') return /\b(senior|sr\.?|staff|principal|lead|manager|director|architect)\b/i.test(text);
  return true;
}

export function matchesContractType(job, contractType) {
  if (!contractType || contractType === 'all') return true;
  const text = `${job.kind || ''} ${job.title || ''} ${job.description || ''}`;
  if (contractType === 'full-time') return /\bfull[- ]?time\b/i.test(text) || !/\b(part[- ]?time|freelance|per task|gig|intern)\b/i.test(text);
  if (contractType === 'part-time') return /\b(part[- ]?time|freelance|side gig|flexible hours)\b/i.test(text);
  if (contractType === 'contract') return /\b(contract|contractor|temporary|project[- ]?based|per task|annotation|gig)\b/i.test(text);
  return true;
}

export function auditResume(resumeText) {
  const raw = String(resumeText || '').trim();
  if (!raw) return null;
  const wordsCount = raw.split(/\s+/).filter(Boolean).length;
  const hasContact = /@|\+?\d[\d\s()-]{7,}/.test(raw);
  const hasSections = /\b(?:summary|profile|experience|skills|education)\b/i.test(raw);
  const metricsCount = (raw.match(/\b\d+(?:\.\d+)?%|\b\d{2,}[+,]?\b|[₱$]\s*\d+/g) || []).length;
  const actionVerbs = (raw.match(/\b(?:led|built|managed|executed|audited|analyzed|improved|resolved|delivered|created|designed|developed|coordinated|streamlined|validated)\b/gi) || []).length;

  const checks = [
    { label: 'Ideal length (180+ words)', ok: wordsCount >= 180, tip: 'Add more detail on your key roles and tools.' },
    { label: 'Contact info', ok: hasContact, tip: 'Include your email or phone number at the top.' },
    { label: 'Core ATS sections', ok: hasSections, tip: 'Use standard headings: Summary, Experience, Skills, Education.' },
    { label: 'Quantified metrics', ok: metricsCount >= 2, tip: 'Add numbers, % accuracy, or volume (e.g. 98% QA, 50+ tickets/day).' },
    { label: 'Action verbs', ok: actionVerbs >= 3, tip: 'Start bullets with strong verbs (Executed, Audited, Resolved, Built).' },
  ];

  let score = 20;
  if (wordsCount >= 180) score += 20;
  else if (wordsCount >= 80) score += 10;
  if (hasContact) score += 15;
  if (hasSections) score += 15;
  score += Math.min(15, metricsCount * 5);
  score += Math.min(15, actionVerbs * 3);
  score = Math.min(100, score);

  const grade = score >= 85 ? 'A · ATS Ready' : score >= 70 ? 'B · Strong' : score >= 50 ? 'C · Needs Polish' : 'D · Incomplete';
  return { score, grade, wordsCount, checks };
}

export function computeMarketMedianPhp(jobs) {
  const sample = jobs.length > 2000 ? jobs.slice(0, 2000) : jobs;
  const pays = [];
  for (const job of sample) {
    const p = parseCompensationPhp(job.description);
    if (p && p.phpMonthly >= 10000 && p.phpMonthly <= 1500000) pays.push(p.phpMonthly);
  }
  if (pays.length < 3) return 0;
  pays.sort((a, b) => a - b);
  return pays[Math.floor(pays.length / 2)];
}

export function extractTopSkills(jobs, limit = 10) {
  const sample = jobs.length > 2000 ? jobs.slice(0, 2000) : jobs;
  const trackedSkills = [
    ['Audio QA', /\baudio\b/i],
    ['Annotation', /\bannotation\b/i],
    ['Transcription', /\btranscription\b/i],
    ['Python', /\bpython\b/i],
    ['SQL', /\bsql\b/i],
    ['React', /\breact\b/i],
    ['TypeScript', /\btypescript\b/i],
    ['Customer Support', /\bcustomer support\b/i],
    ['QA Testing', /\b(?:qa|quality assurance)\b/i],
    ['Data Analysis', /\bdata analy/i],
    ['Moderation', /\bmoderation\b/i],
    ['Tagalog / Filipino', /\b(?:tagalog|filipino)\b/i],
  ];
  const counts = trackedSkills.map(([label, re]) => {
    let count = 0;
    for (const j of sample) {
      if (re.test(`${j.title || ''} ${(j.description || '').slice(0, 600)}`)) count++;
    }
    return { label, count };
  });
  return counts.filter(c => c.count > 0).sort((a, b) => b.count - a.count).slice(0, limit);
}

export function extractExperienceYears(job) {
  const text = `${job?.title || ''} ${job?.description || ''}`;
  if (/\b(?:no\s+(?:prior\s+)?experience\s+(?:required|needed)|fresh\s+graduates?\s+welcome|0[-–]1\s+years?)\b/i.test(text)) {
    return 'Entry · 0–1 yr';
  }
  const rangeMatch = text.match(/\b(\d{1,2})\s*(?:[-–to]{1,3})\s*(\d{1,2})\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:relevant\s+|professional\s+|related\s+|work\s+)?experience\b/i);
  if (rangeMatch) {
    const low = Number(rangeMatch[1]);
    if (low <= 15) return `${low}–${rangeMatch[2]} yrs exp`;
  }
  const plusMatch = text.match(/\b(?:at\s+least\s+|minimum\s+(?:of\s+)?)?(\d{1,2})\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:relevant\s+|professional\s+|related\s+|work\s+|hands-on\s+)?experience\b/i);
  if (plusMatch) {
    const yrs = Number(plusMatch[1]);
    if (yrs === 0) return 'Entry · 0 yrs';
    if (yrs > 0 && yrs <= 15) return `${yrs}+ yrs exp`;
  }
  return '';
}

export function extractJobPerks(job) {
  const text = String(job?.description || '');
  if (!text) return [];
  const perks = [];
  const rules = [
    ['💻 Equipment Provided', /\b(?:company[- ]provided\s+(?:laptop|macbook|equipment)|macbook\s+provided|hardware\s+stipend|equipment\s+allowance|laptop\s+provided)\b/i],
    ['🌐 Internet / WFH Stipend', /\b(?:internet\s+(?:allowance|stipend|reimbursement)|wfh\s+(?:allowance|stipend|setup)|home\s+office\s+(?:stipend|budget|allowance)|wifi\s+allowance)\b/i],
    ['🏥 HMO / Health', /\b(?:hmo|health\s+insurance|medical\s+(?:coverage|insurance|benefits)|dental\s+and\s+vision)\b/i],
    ['🎁 13th Month / Bonus', /\b(?:13th[- ]month|performance\s+bonus|annual\s+bonus)\b/i],
    ['🌴 Paid Time Off', /\b(?:paid\s+time\s+off|unlimited\s+pto|paid\s+(?:vacation|leave|holidays))\b/i],
    ['📚 Learning Budget', /\b(?:learning\s+(?:stipend|budget|allowance)|professional\s+development\s+budget|tuition\s+reimbursement)\b/i],
  ];
  for (const [label, re] of rules) {
    if (re.test(text)) perks.push(label);
  }
  return perks;
}

export function extractLanguageBadge(job) {
  const title = String(job?.title || '');
  const desc = String(job?.description || '');
  const combined = `${title}\n${desc}`;
  const langs = [
    ['🇵🇭 Filipino / Tagalog', /\b(?:tagalog|filipino|cebuano|bisaya|ilocano)\b/i],
    ['🇯🇵 Japanese', /\b(?:japanese|jlpt\s*n[1-3])\b/i],
    ['🇰🇷 Korean', /\b(?:korean|topik)\b/i],
    ['🇨🇳 Mandarin', /\b(?:mandarin|cantonese)\b/i],
    ['🇪🇸 Spanish', /\b(?:spanish|bilingual\s+spanish)\b/i],
    ['🇫🇷 French', /\b(?:french|bilingual\s+french)\b/i],
    ['🇩🇪 German', /\b(?:german|bilingual\s+german)\b/i],
    ['🇬🇧 C1/C2 English', /\b(?:c[12]\s+english|native[- ]level\s+english|ef\s+set\s+c[12])\b/i],
  ];
  for (const [label, re] of langs) {
    if (re.test(title)) return label;
  }
  for (const [label, re] of langs) {
    if (label.includes('Filipino') || label.includes('English')) {
      if (re.test(combined)) return label;
    } else if (new RegExp(`\\b(?:fluent|proficient|native|bilingual|speaker)\\s+(?:in\\s+)?${re.source}`, 'i').test(desc)) {
      return label;
    }
  }
  return '';
}

export function extractHiringFriction(job) {
  const text = String(job?.description || '');
  if (/\b(?:loom\s+video|video\s+introduction|record\s+a\s+(?:short\s+)?video|one[- ]way\s+video\s+interview)\b/i.test(text)) {
    return { label: '🎥 Video Intro', detail: 'Requests a recorded Loom or video introduction.' };
  }
  if (/\b(?:paid\s+trial|paid\s+test\s+project|paid\s+work\s+trial)\b/i.test(text)) {
    return { label: '🧪 Paid Trial', detail: 'Includes a paid trial task during hiring.' };
  }
  if (/\b(?:take[- ]home\s+(?:assignment|challenge|test|project)|coding\s+(?:challenge|assessment)|hackerrank|codility|testgorilla)\b/i.test(text)) {
    return { label: '💻 Assessment', detail: 'Includes a skills test or take-home challenge.' };
  }
  const url = String(job?.applyUrl || job?.url || '').toLowerCase();
  if (/(?:greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com|recruitee\.com|breezy\.hr|teamtailor\.com)/.test(url)) {
    return { label: '⚡ Direct Apply', detail: 'Direct employer ATS form without third-party aggregator redirects.' };
  }
  return null;
}

export function detectAtsPlatformTip(job) {
  const url = String(job?.applyUrl || job?.url || '').toLowerCase();
  if (url.includes('myworkdayjobs.com') || url.includes('workday.com')) {
    return { platform: 'Workday', tip: 'Workday parses strict single-column ATS PDFs/DOCX best — avoid tables or multi-column layouts.' };
  }
  if (url.includes('greenhouse.io')) {
    return { platform: 'Greenhouse', tip: 'Greenhouse auto-fills basic contact fields and shows your clean PDF directly to recruiters.' };
  }
  if (url.includes('lever.co')) {
    return { platform: 'Lever', tip: 'Lever extracts work history from standard section headers (WORK EXPERIENCE, EDUCATION, SKILLS).' };
  }
  if (url.includes('ashbyhq.com')) {
    return { platform: 'Ashby', tip: 'Ashby highlights portfolio/LinkedIn URLs and concise quantified bullets.' };
  }
  if (url.includes('workable.com')) {
    return { platform: 'Workable', tip: 'Workable scores exact keyword matches in your Summary and Skills sections.' };
  }
  if (url.includes('smartrecruiters.com')) {
    return { platform: 'SmartRecruiters', tip: 'SmartRecruiters parses DOCX and Classic ATS PDFs cleanly with standard date ranges.' };
  }
  return null;
}

export function extractSearchSnippet(description, rawQuery) {
  const plain = String(description || '').replace(/\s+/g, ' ').trim();
  if (!plain) return null;
  const branches = String(rawQuery || '')
    .replace(/(?:^|\s)-[a-z0-9+#._-]+/gi, ' ')
    .replace(/"/g, ' ')
    .replace(/\*/g, '')
    .split(/\s+OR\s+/i)
    .map(b => b.trim())
    .filter(Boolean);
  if (!branches.length) return null;
  const skipNoise = new Set(['or', 'and', 'not', 'the', 'for', 'with']);
  for (const branch of branches) {
    const candidates = branch
      .split(/[\s,/|&()]+/)
      .map(w => w.trim())
      .filter(w => w.length >= 3 && !skipNoise.has(w.toLowerCase()));
    for (const term of candidates) {
      const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const m = new RegExp(`(?:^|[^\\p{L}\\p{N}])(${esc})`, 'iu').exec(plain);
      if (!m) continue;
      const idx = m.index + (m[0].length - m[1].length);
      const start = Math.max(0, idx - 42);
      const end = Math.min(plain.length, idx + term.length + 58);
      return {
        prefix: (start > 0 ? '…' : '') + plain.slice(start, idx),
        match: plain.slice(idx, idx + term.length),
        suffix: plain.slice(idx + term.length, end) + (end < plain.length ? '…' : ''),
      };
    }
  }
  return null;
}

export function autoParsePastedPosting(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);
  if (!lines.length) return {};
  let url = '';
  const urlMatch = String(rawText).match(/https?:\/\/[^\s)>\]]+/i);
  if (urlMatch) url = urlMatch[0];
  const nonUrlLines = lines.filter(l => !/^https?:\/\//i.test(l));
  let title = '';
  let company = '';
  let location = '';
  for (const line of nonUrlLines.slice(0, 12)) {
    if (!title && line.length >= 4 && line.length <= 95 && !/^(?:about|overview|description|location|salary|pay|company)\s*:/i.test(line)) {
      const atSplit = line.match(/^(.+?)\s+(?:at|@|—|–|-|\|)\s+([A-Z][\w.&' -]{1,45})$/);
      if (atSplit) {
        title = atSplit[1].trim();
        company = atSplit[2].trim();
        continue;
      }
      title = line;
      continue;
    }
    const coLabel = line.match(/^(?:company|employer|organization)\s*:\s*(.+)$/i);
    if (!company && coLabel) { company = coLabel[1].trim(); continue; }
    const locLabel = line.match(/^(?:location|workplace|where)\s*:\s*(.+)$/i);
    if (!location && locLabel) { location = locLabel[1].trim(); continue; }
    if (!location && /\b(?:remote|philippines|manila|hybrid|worldwide|apac)\b/i.test(line) && line.length <= 70) {
      location = line;
      continue;
    }
    if (!company && title && line !== title && line.length >= 2 && line.length <= 52 && !/[.!?]$/.test(line)) {
      company = line;
    }
  }
  return { title, company, location, url };
}

export function extractApplicationDeadline(job) {
  const text = String(job?.description || '');
  if (!text) return '';
  const datePatterns = [
    /\b(?:apply\s+(?:by|before)|application\s+deadline|applications?\s+close(?:\s+on)?|closing\s+date)\s*[:–-]?\s*([A-Z][a-z]{2,8}\.?\s+\d{1,2}(?:,\s*20\d{2})?|\d{1,2}\s+[A-Z][a-z]{2,8}\.?(?:\s+20\d{2})?|20\d{2}-\d{2}-\d{2})/i,
  ];
  for (const re of datePatterns) {
    const m = text.match(re);
    if (m?.[1]) return `⏳ Closes ${m[1].trim()}`;
  }
  if (/\b(?:immediate\s+(?:start|hire|hiring)|urgent(?:ly)?\s+hiring|start\s+immediately)\b/i.test(`${job?.title || ''} ${text}`)) {
    return '⚡ Immediate Start';
  }
  return '';
}

export function explainJobFitBreakdown(job, profile) {
  if (!profile) return null;
  const titleSet = new Set(usefulWords(job?.title || ''));
  const contentSet = new Set(usefulWords(job?.description || ''));
  const titleHits = profile.terms.filter(term => titleSet.has(term));
  const contentHits = profile.terms.filter(term => contentSet.has(term) && !titleSet.has(term));
  let bestGroupLabel = '';
  let bestGroupPts = 0;
  for (const group of profile.groups) {
    const rel = groupCount(job?.title || '', group.pattern) ? 10 : groupCount(job?.description || '', group.pattern) ? 3 : 0;
    const pts = rel * Math.min(group.strength, 4);
    if (pts > bestGroupPts) {
      bestGroupPts = pts;
      bestGroupLabel = group.label;
    }
  }
  const titlePts = titleHits.length * 5;
  const contentPts = Math.min(contentHits.length, 8);
  const rawTotal = resumeScore(job, profile);
  const pct = Math.min(98, Math.max(12, Math.round(rawTotal * 2.1)));
  const jobWords = usefulWords(`${job?.title || ''} ${job?.description || ''}`);
  const myTerms = new Set(profile.terms);
  const missingTop = [...new Set(jobWords.filter(w => !myTerms.has(w) && w.length >= 4))].slice(0, 3);
  const rawForS = Math.ceil(80 / 2.1); // 39 raw pts -> 82%
  const rawGap = Math.max(0, rawForS - rawTotal);
  return {
    pct,
    bestGroupLabel,
    groupPctApprox: Math.round(bestGroupPts * 2.1),
    titleHits: titleHits.slice(0, 4),
    titlePctApprox: Math.round(titlePts * 2.1),
    contentHitsCount: contentHits.length,
    contentPctApprox: Math.round(contentPts * 2.1),
    missingTop,
    needsForS: pct >= 80 ? 0 : Math.max(1, Math.ceil((80 - pct) / 10)),
    rawGap,
  };
}

export function annotateInlinePhpAmounts(line) {
  const str = String(line || '');
  if (!str || !/[$€£]|\b(?:USD|EUR|GBP|AUD|CAD|SGD)\b/i.test(str)) return str;
  return str.replace(payPattern, fullMatch => {
    if (/₱|PHP/i.test(fullMatch)) return fullMatch;
    const parsed = parseCompensationPhp(fullMatch);
    if (!parsed?.phpMonthly) return fullMatch;
    const k = parsed.phpMonthly >= 1000 ? `₱${Math.round(parsed.phpMonthly / 1000)}k/mo` : `₱${parsed.phpMonthly}/mo`;
    return `${fullMatch} [~${k}]`;
  });
}

const NON_VOICE_EXPLICIT_RE = /\b(?:non[- ]?voice|no\s+(?:phone\s+)?calls?|no\s+cold\s+calling|chat\s+(?:and|&|\/)\s+email\s+(?:only|support)|pure(?:ly)?\s+(?:chat|email|back[- ]?office)|written\s+support\s+only|ticket[- ]based\s+support)\b/i;
const VOICE_EXPLICIT_RE = /\b(?:inbound\s+(?:and\s+outbound\s+|\/?\s*outbound\s+)?calls?|outbound\s+calls?|cold\s+call(?:ing|s)|phone\s+support|voice\s+(?:account|support|agent|representative|channel)|take\s+(?:customer\s+|inbound\s+)?calls|making\s+\d+\+?\s*calls|telemarketing|call\s+center\s+agent)\b/i;
const NON_VOICE_ROLE_RE = /\b(?:data\s+annotat(?:or|ion)|ai\s+trainer|search\s+(?:quality\s+)?evaluator|llm\s+evaluator|transcri(?:ber|ption|ptionist)|data\s+entry|software\s+(?:engineer|developer)|frontend|backend|full[- ]?stack|qa\s+(?:engineer|analyst|tester)|copywriter|content\s+writer|graphic\s+designer|video\s+editor|bookkeeper|accountant|data\s+analyst)\b/i;

export function classifyVoiceSetup(job) {
  const title = String(job?.title || '');
  const desc = String(job?.description || '');
  const combined = `${title} ${desc}`;
  if (NON_VOICE_EXPLICIT_RE.test(combined)) {
    return { mode: 'non-voice', explicit: true, label: '🔇 Non-Voice', detail: 'Explicitly specifies non-voice, chat/email, or no-call duties.' };
  }
  if (VOICE_EXPLICIT_RE.test(combined)) {
    return { mode: 'voice', explicit: true, label: '🎧 Voice / Calls', detail: 'Includes phone support, inbound/outbound calls, or voice queues.' };
  }
  if (NON_VOICE_ROLE_RE.test(title)) {
    return { mode: 'non-voice', explicit: false, label: '🔇 Non-Voice', detail: 'Back-office, annotation, or technical role with no phone-call requirements.' };
  }
  return { mode: 'unspecified', explicit: false, label: '', detail: '' };
}

export function matchesVoiceSetup(job, voiceMode = 'all') {
  if (!voiceMode || voiceMode === 'all') return true;
  const classified = classifyVoiceSetup(job);
  if (voiceMode === 'non-voice') return classified.mode === 'non-voice';
  if (voiceMode === 'voice') return classified.mode === 'voice';
  return true;
}

export function detectEmploymentArrangement(job) {
  const text = `${job?.title || ''} ${job?.kind || ''} ${job?.description || ''}`;
  if (/\b(?:sss\b|philhealth|pag[- ]?ibig|\bhdmf\b|13th[- ]month|hmo\s+(?:on\s+day\s+1|coverage|provided|from\s+day\s+1)|employer\s+of\s+record|\beor\b|local\s+payroll|regularization|ph\s+entity|bir\s+2316)\b/i.test(text)) {
    return {
      kind: 'eor-local',
      label: '🏢 PH Entity / EOR',
      detail: 'Includes PH statutory benefits (SSS/PhilHealth/Pag-IBIG/13th month/HMO) or Employer of Record payroll.',
    };
  }
  if (/\b(?:independent\s+contractor|\b1099\b|freelance(?:r)?\s+(?:contract|agreement|role|basis)|self[- ]employed|contractor\s+(?:agreement|rate|role|basis)|service\s+agreement|b2b\s+contract|no\s+employer[- ]employee\s+relationship)\b/i.test(text)) {
    return {
      kind: 'contractor',
      label: '🧾 Independent Contractor',
      detail: 'Independent contractor / freelance engagement (self-managed BIR 8% tax & statutory contributions).',
    };
  }
  return null;
}

export function extractPayoutInfo(job) {
  const text = String(job?.description || '');
  if (!text) return [];
  const badges = [];
  const rails = [
    ['💸 Wise', /\b(?:transferwise|paid\s+via\s+wise|payouts?\s+via\s+wise|wise\s+transfer|\bwise\b(?=\s*(?:,\s*|or\s+|and\s+|\/)\s*(?:payoneer|paypal|deel|bank)))/i],
    ['💸 Deel', /\b(?:paid\s+(?:via|through)\s+deel|deel\s+(?:contract|payroll|payout|wallet)|via\s+deel)\b/i],
    ['💸 Payoneer', /\bpayoneer\b/i],
    ['💸 PayPal', /\bpaypal\b/i],
    ['💸 Direct Bank / GCash', /\b(?:direct\s+bank\s+transfer|local\s+bank\s+transfer|wire\s+transfer|\bgcash\b)\b/i],
  ];
  for (const [label, re] of rails) {
    if (re.test(text)) badges.push(label);
  }
  if (/\b(?:weekly\s+(?:pay|payouts?|payments?|billing))\b/i.test(text)) badges.push('🗓 Weekly Pay');
  else if (/\b(?:bi[- ]?weekly\s+(?:pay|payouts?|payments?|payroll)|fortnightly\s+pay|every\s+two\s+weeks)\b/i.test(text)) badges.push('🗓 Bi-Weekly Pay');
  else if (/\b(?:semi[- ]?monthly|15th\s+and\s+30th|twice\s+a\s+month)\b/i.test(text)) badges.push('🗓 Semi-Monthly Pay');
  else if (/\b(?:monthly\s+(?:payouts?|pay|invoice|retainer))\b/i.test(text)) badges.push('🗓 Monthly Pay');
  return badges.slice(0, 3);
}

export function extractHardwareSpecs(job) {
  const text = String(job?.description || '');
  if (!text) return [];
  const specs = [];
  const ram = text.match(/\b(8|12|16|32|64)\s*gb\s+(?:of\s+)?ram\b/i);
  if (ram) specs.push(`💻 ${ram[1]}GB+ RAM`);
  const cpu = text.match(/\b(?:(?:intel\s+)?core\s+i[3579]|ryzen\s+[3579]|apple\s+m[1-4](?:\s+pro|\s+max)?)\b/i);
  if (cpu) specs.push(`⚙ ${cpu[0].replace(/\s+/g, ' ').trim()}`);
  const mbps = text.match(/\b(\d{2,3})\s*\+?\s*mbps\b/i);
  if (mbps) specs.push(`🌐 ${mbps[1]}+ Mbps`);
  if (/\b(?:backup\s+power|power\s+station|\bups\b|uninterruptible\s+power|generator|backup\s+internet|pocket\s+wifi)\b/i.test(text)) {
    specs.push('🔋 Backup Power / ISP');
  }
  if (/\b(?:dual\s+monitors?|two\s+monitors?|second\s+monitor)\b/i.test(text)) {
    specs.push('🖥 Dual Monitor');
  }
  if (/\b(?:noise[- ]cancell?ing\s+(?:headset|microphone)|usb\s+headset)\b/i.test(text)) {
    specs.push('🎧 Noise-Canceling Headset');
  }
  return specs.slice(0, 5);
}

export function computeHiringSignal(job, now = Date.now()) {
  let score = 0;
  const ageDays = job?.date ? Math.max(0, (now - Number(job.date)) / 86400000) : null;
  if (ageDays !== null) {
    if (ageDays <= 3) score += 2;
    else if (ageDays <= 14) score += 1;
    else if (ageDays > 30) score -= 2;
  } else {
    score -= 1;
  }
  const url = String(job?.applyUrl || job?.url || '').toLowerCase();
  const isDirectAts = /(?:greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com|myworkdayjobs\.com|recruitee\.com|breezy\.hr|teamtailor\.com)/.test(url);
  if (isDirectAts) score += 2;
  if (extractCompensation(job?.description || '')) score += 1;
  const desc = String(job?.description || '');
  const isPool = /\b(?:talent\s+pool|talent\s+community|future\s+openings|evergreen\s+requisition|express\s+interest)\b/i.test(`${job?.title || ''} ${desc}`);
  if (isPool) score -= 2;
  else if (desc.length >= 420) score += 1;

  if (score >= 4) {
    return { tier: 'high', label: '🟢 High Signal', detail: 'Fresh, well-specified posting on a verified employer ATS.' };
  }
  if (score >= 2) {
    return { tier: 'medium', label: '🟡 Medium Signal', detail: 'Active listing — confirm opening status and scope on the employer portal.' };
  }
  return { tier: 'low', label: '🟠 Low / Aging Signal', detail: 'Older, evergreen, or aggregator listing — apply quickly without over-investing.' };
}

const TECH_STACK_CATALOG = [
  ['Excel', /\b(?:microsoft\s+excel|ms\s+excel|advanced\s+excel|\bexcel\b)\b/i],
  ['Google Sheets', /\bgoogle\s+sheets?\b/i],
  ['Google Workspace', /\b(?:google\s+workspace|g\s*suite)\b/i],
  ['Microsoft 365', /\b(?:microsoft\s+365|office\s+365|ms\s+office)\b/i],
  ['SQL', /\b(?:sql|postgresql|postgres|mysql|bigquery|snowflake)\b/i],
  ['Python', /\bpython\b/i],
  ['JavaScript', /\bjavascript\b/i],
  ['TypeScript', /\btypescript\b/i],
  ['React', /\breact(?:\.js|js)?\b/i],
  ['Node.js', /\bnode(?:\.js|js)\b/i],
  ['AWS', /\b(?:aws|amazon\s+web\s+services)\b/i],
  ['Docker', /\bdocker\b/i],
  ['Playwright', /\bplaywright\b/i],
  ['Git', /\b(?:github|gitlab|\bgit\b)\b/i],
  ['Jira', /\bjira\b/i],
  ['Confluence', /\bconfluence\b/i],
  ['Notion', /\bnotion\b/i],
  ['Asana', /\basana\b/i],
  ['Trello', /\btrello\b/i],
  ['ClickUp', /\bclickup\b/i],
  ['Monday.com', /\bmonday\.com\b/i],
  ['Airtable', /\bairtable\b/i],
  ['Slack', /\bslack\b/i],
  ['Zendesk', /\bzendesk\b/i],
  ['Intercom', /\bintercom\b/i],
  ['Freshdesk', /\bfreshdesk\b/i],
  ['Gorgias', /\bgorgias\b/i],
  ['HubSpot', /\bhubspot\b/i],
  ['Salesforce', /\bsalesforce\b/i],
  ['Shopify', /\bshopify\b/i],
  ['WordPress', /\bwordpress\b/i],
  ['Webflow', /\bwebflow\b/i],
  ['Figma', /\bfigma\b/i],
  ['Canva', /\bcanva\b/i],
  ['Photoshop', /\bphotoshop\b/i],
  ['Premiere Pro', /\bpremiere\s+pro\b/i],
  ['CapCut', /\bcapcut\b/i],
  ['QuickBooks', /\bquickbooks\b/i],
  ['Xero', /\bxero\b/i],
  ['NetSuite', /\bnetsuite\b/i],
  ['Zapier', /\bzapier\b/i],
  ['Make.com', /\b(?:make\.com|integromat)\b/i],
  ['n8n', /\bn8n\b/i],
  ['Power BI', /\bpower\s*bi\b/i],
  ['Tableau', /\btableau\b/i],
  ['Looker', /\blooker\b/i],
  ['Labelbox', /\blabelbox\b/i],
  ['CVAT', /\bcvat\b/i],
];

export function extractTechStackTools(job) {
  const text = `${job?.title || ''} ${job?.description || ''}`;
  if (!text.trim()) return [];
  const coLower = String(job?.company || '').trim().toLowerCase();
  const found = [];
  for (const [label, re] of TECH_STACK_CATALOG) {
    if (label.toLowerCase() === coLower) continue;
    if (re.test(text)) found.push(label);
    if (found.length >= 10) break;
  }
  return found;
}

const DIRECT_ATS_NAMES = new Set(feeds.map(f => f.name));
const REMOTE_BOARD_SET = new Set(remoteBoardNames);
const AI_VENDOR_RE = /\b(?:rws|trainai|welo|weloglobal|innodata|lilt|appen|scale\s*ai|snorkel|labelbox|roboflow|invisible|mercor|outlier|alignerr|mindrift|telus|transperfect|welocalize|lionbridge|centific|sama|surge\s*ai|turing|braintrust|cohere|anthropic|openai|perplexity|elevenlabs|together\s*ai|baseten|fireworks)\b/i;

export function matchesSourceFilter(job, source = 'all') {
  if (!source || source === 'all') return true;
  const sources = [job?.source, ...(Array.isArray(job?.alsoOn) ? job.alsoOn : [])].filter(Boolean);
  if (source === 'group:direct-ats') {
    const url = String(job?.applyUrl || job?.url || '').toLowerCase();
    return sources.some(s => DIRECT_ATS_NAMES.has(s)) ||
      /(?:greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com|myworkdayjobs\.com)/.test(url);
  }
  if (source === 'group:ai-vendors') {
    return AI_VENDOR_RE.test(`${sources.join(' ')} ${job?.company || ''}`);
  }
  if (source === 'group:remote-boards') {
    return sources.some(s => REMOTE_BOARD_SET.has(s));
  }
  return sources.includes(source);
}

export function selectJobs(
  jobs,
  {
    keyword = '',
    searchScope = 'all',
    exclude = '',
    location = 'Philippines',
    days = 0,
    source = 'all',
    workMode = 'all',
    voiceMode = 'all',
    timezone = 'all',
    level = 'all',
    contractType = 'all',
    minPayPhp = 0,
    hasPayOnly = false,
    phExplicitOnly = false,
    phHub = 'all',
    hiddenIds = null,
    profile = null,
    sort = 'match',
    now = Date.now(),
  }
) {
  const rawKw = String(keyword || '').trim();
  const isRegexKw = /^\/(.{1,120})\/([i]?)$/.test(rawKw);
  const inlineExcludes = [];
  const cleanedKeyword = isRegexKw
    ? rawKw
    : rawKw.replace(/(?:^|\s)-([a-z0-9+#._-]{2,})/gi, (_, neg) => {
        inlineExcludes.push(neg.toLowerCase());
        return ' ';
      }).trim();
  const alternatives = isRegexKw
    ? [cleanedKeyword]
    : cleanedKeyword
        .replace(/^(?:OR|AND)\s+|\s+(?:OR|AND)$/gi, '')
        .split(/\s+OR\s+/i)
        .map(term => term.replace(/^(?:OR|AND)\s+|\s+(?:OR|AND)$/gi, '').trim())
        .filter(term => term && !/^(?:or|and|not)$/i.test(term));
  const excludeTerms = [
    ...inlineExcludes,
    ...String(exclude || '')
      .toLowerCase()
      .split(/[\s,]+/)
      .map(t => t.replace(/^-+/, '').trim())
      .filter(Boolean),
  ];

  return jobs
    .filter(job => {
      if (hiddenIds?.size && postingKeys(job).some(id => hiddenIds.has(id))) return false;
      if (!locationMatches(job, location)) return false;
      if (!matchesSourceFilter(job, source)) return false;
      if (workMode === 'remote' && !isRemoteJob(job)) return false;
      if (workMode === 'onsite' && isRemoteJob(job)) return false;
      if (phHub && phHub !== 'all' && !matchesPhHybridHub(job, phHub)) return false;
      if (!matchesVoiceSetup(job, voiceMode)) return false;
      if (!matchesTimezone(job, timezone)) return false;
      if (!matchesLevel(job, level)) return false;
      if (!matchesContractType(job, contractType)) return false;
      if (minPayPhp > 0 || hasPayOnly) {
        const pay = parseCompensationPhp(job.description);
        if (!pay || (minPayPhp > 0 && pay.phpMonthly < minPayPhp)) return false;
      }
      if (phExplicitOnly) {
        const hay = `${job.location || ''} ${job.title || ''} ${job.description || ''}`;
        if (!countryPattern.test(hay) && !regionPattern.test(hay)) return false;
      }
      if (excludeTerms.length) {
        const hay = `${job.title || ''} ${job.company || ''} ${job.description || ''}`.toLowerCase();
        if (excludeTerms.some(term => hay.includes(term))) return false;
      }
      if (days && (!job.date || job.date < now - days * 86400000 || job.date > now + 600000)) return false;
      return true;
    })
    .map(job => {
      const scores = alternatives.map(term => ({ term, score: keywordScore(job, term, searchScope) }));
      const keywordMatch = scores.length ? Math.max(...scores.map(item => item.score)) : 1;
      if (!keywordMatch) return null;
      const resumeMatch = resumeScore(job, profile);
      if (profile && resumeMatch < 5) return null;
      const parsedPay = (sort === 'pay' || sort === 'ph-fit') ? parseCompensationPhp(job.description) : null;
      const isPhExplicit = sort === 'ph-fit'
        ? countryPattern.test(`${job.location || ''} ${job.title || ''} ${job.description || ''}`)
        : false;
      return {
        job,
        keywordMatch,
        keywordHits: alternatives.length > 1 ? scores.filter(item => item.score > 0).map(item => item.term) : [],
        resumeMatch,
        payMonthly: parsedPay?.phpMonthly || 0,
        isPhExplicit,
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      const byDate = (b.job.date || 0) - (a.job.date || 0);
      const byMatch = b.resumeMatch + b.keywordMatch - (a.resumeMatch + a.keywordMatch);
      if (sort === 'pay') return b.payMonthly - a.payMonthly || byMatch || byDate;
      if (sort === 'company') return a.job.company.localeCompare(b.job.company) || byMatch || byDate;
      const recencyPts = d => {
        if (!d) return 0;
        const ageDays = Math.max(0, (now - d) / 86400000);
        if (ageDays <= 1) return 40;
        if (ageDays <= 3) return 32;
        if (ageDays <= 7) return 24;
        if (ageDays <= 14) return 16;
        if (ageDays <= 30) return 8;
        return 0;
      };
      if (sort === 'ph-fit') {
        const phScore = x =>
          x.resumeMatch * 1.8 +
          x.keywordMatch +
          (x.isPhExplicit ? 36 : 0) +
          (x.payMonthly > 0 ? 18 : 0) +
          recencyPts(x.job.date) * 0.75;
        return phScore(b) - phScore(a) || byMatch || byDate;
      }
      if (sort === 'smart') {
        const aSmart = a.resumeMatch + a.keywordMatch + recencyPts(a.job.date);
        const bSmart = b.resumeMatch + b.keywordMatch + recencyPts(b.job.date);
        return bSmart - aSmart || byDate || byMatch;
      }
      return sort === 'recent' ? byDate || byMatch : byMatch || byDate;
    });
}

// ===== Track 2 & 3 Deep Recon Signals (#12, #15–#21, #24) =====

const PH_HUB_PATTERNS = {
  bgc: /\b(?:bgc|bonifacio\s+global\s+city|taguig|mckinley\s+hill|uptown\s+bonifacio)\b/i,
  makati: /\b(?:makati|ayala\s+avenue|salcedo|legaspi\s+village)\b/i,
  ortigas: /\b(?:ortigas|pasig|mandaluyong|shaw\s+boulevard|bridgetowne)\b/i,
  qc: /\b(?:quezon\s+city|eastwood|vertis\s+north|up\s+ayala\s+technohub|cubao)\b/i,
  alabang: /\b(?:alabang|muntinlupa|filinvest|northgate)\b/i,
  cebu: /\b(?:cebu|it\s+park|cebu\s+business\s+park|mandaue|lapu-?lapu)\b/i,
  clark: /\b(?:clark|angeles\s+city|pampanga|subic)\b/i,
  davao: /\b(?:davao)\b/i,
};

export function matchesPhHybridHub(job, hub = 'all') {
  if (!hub || hub === 'all') return true;
  const re = PH_HUB_PATTERNS[String(hub).toLowerCase()];
  if (!re) return true;
  return re.test(`${job?.location || ''} ${job?.title || ''} ${job?.description || ''}`);
}

/** #17 Secret Code-Word / Attention-Check Trap Detector inside job descriptions. */
export function detectSecretCodeWord(job) {
  const desc = String(job?.description || '');
  if (!desc) return null;
  const patterns = [
    /(?:include|mention|write|put|type|start(?:\s+your\s+(?:cover\s+letter|application|response))?\s+with|add)\s+(?:the\s+)?(?:secret\s+)?(?:word|phrase|code|keyword|subject(?:\s+line)?)\s*[:“"']?\s*["“']([A-Za-z0-9 _!#-]{2,36})["”']/i,
    /(?:[Ii]nclude|[Mm]ention|[Ww]rite|[Pp]ut|[Tt]ype)\s+the\s+(?:[Ss]ecret\s+)?(?:word|code|keyword)\s+([A-Z0-9_-]{3,24})\b/,
    /["“']([A-Za-z0-9]{3,24})["”']\s+in\s+(?:the\s+first\s+line|your\s+cover\s+letter|your\s+application|the\s+subject\s+line)/i,
  ];
  for (const re of patterns) {
    const m = desc.match(re);
    if (m && m[1]) {
      const word = m[1].trim();
      if (!/^(?:resume|cv|cover letter|portfolio|salary|pdf)$/i.test(word)) {
        return { codeWord: word, hint: `ATS Attention Check: include "${word}" in your application / cover letter!` };
      }
    }
  }
  return null;
}

/** #16 Apply-Effort & Friction Timer Estimator. */
export function estimateApplyEffort(job) {
  const text = `${job?.title || ''} ${job?.description || ''}`;
  const url = String(job?.applyUrl || job?.url || '').toLowerCase();
  const hasVideoOrTest = /\b(?:loom\s+video|video\s+introduction|record\s+a\s+(?:\d+-?\s*min(?:ute)?\s+)?video|voice\s+recording|vocaroo|take-?home\s+(?:test|assignment|challenge)|paid\s+trial\s+task|complete\s+(?:an?\s+)?assessment)\b/i.test(text);
  const codeTrap = detectSecretCodeWord(job);
  if (hasVideoOrTest) {
    return { tier: 'heavy', minutes: 20, label: '🎥 ~20m · Video / Test Req', detail: 'Mentions a Loom/audio intro or skills assessment.' };
  }
  if (/myworkdayjobs\.com|taleo\.net|icims\.com|brassring/i.test(url)) {
    return { tier: 'medium', minutes: 12, label: '📝 ~12m · Account Portal', detail: 'Enterprise ATS (Workday/iCIMS/Taleo) requires portal account creation.' };
  }
  if (/ashbyhq\.com|lever\.co|greenhouse\.io|grnh\.se|workable\.com/i.test(url) && !codeTrap) {
    return { tier: 'fast', minutes: 2, label: '⚡ ~2m Quick Apply', detail: '1-page direct ATS form — fast résumé + link upload.' };
  }
  return { tier: 'standard', minutes: 6, label: codeTrap ? '🔑 ~6m · Code-Word Check' : '📋 ~5m Standard Apply', detail: codeTrap ? codeTrap.hint : 'Standard employer application form.' };
}

/** #19 Company Stage & Employer Archetype Classifier. */
export function classifyCompanyStage(job) {
  const co = `${job?.company || ''} ${job?.source || ''}`;
  const desc = String(job?.description || '');
  if (AI_VENDOR_RE.test(co) || /\b(?:rlhf|llm\s+training|ai\s+data\s+trainer|model\s+evaluation)\b/i.test(desc)) {
    return { kind: 'ai-lab', label: '🤖 AI Lab / Data Vendor' };
  }
  if (/\b(?:concentrix|taskus|alorica|teleperformance|sutherland|foundever|telus|cloudstaff|booth|bruntwork|cyberbacker|accenture)\b/i.test(co)) {
    return { kind: 'bpo-eor', label: '🇵🇭 PH BPO / EOR Hub' };
  }
  if (/\b(?:y\s+combinator|yc\s+[wsf]\d{2}|series\s+[abc]\b|seed-stage|fast-growing\s+startup|early-stage\s+startup)\b/i.test(desc)) {
    return { kind: 'startup', label: '🚀 VC-Backed Startup' };
  }
  if (/\b(?:non-?profit|501\(c\)\(3\)|wikimedia|mozilla|foundation|ngo)\b/i.test(`${co} ${desc}`)) {
    return { kind: 'nonprofit', label: '🏛 Mission / Nonprofit' };
  }
  return { kind: 'enterprise', label: '🏢 Tech / Global Employer' };
}

/** #20 Contract Duration & Weekly Hours Extractor. */
export function extractHoursAndDuration(job) {
  const text = `${job?.title || ''} ${job?.kind || ''} ${job?.description || ''}`;
  const pills = [];
  const hrsMatch = text.match(/\b(\d{1,2})\s*(?:[-–to]+\s*(\d{1,2}))?\s*(?:hrs?|hours?)\s*(?:\/|per|a)\s*week\b/i);
  if (hrsMatch) {
    const lo = Number(hrsMatch[1]);
    const hi = Number(hrsMatch[2] || lo);
    if (hi <= 30) pills.push(`⏱ Part-Time (${hrsMatch[2] ? `${lo}–${hi}` : lo}h/wk)`);
    else pills.push(`⏱ Full-Time (${hrsMatch[2] ? `${lo}–${hi}` : lo}h/wk)`);
  } else if (/\bpart[\s-]?time\b/i.test(text)) {
    pills.push('⏱ Part-Time');
  }
  const durMatch = text.match(/\b(\d{1,2})\s*[-–]?\s*months?\s+(?:contract|engagement|project|fixed-term)\b/i);
  if (durMatch) pills.push(`📅 ${durMatch[1]}-Mo Contract`);
  if (/\b(?:self-paced|choose\s+your\s+own\s+hours|work\s+whenever\s+you\s+want|no\s+minimum\s+hours)\b/i.test(text)) {
    pills.push('🌿 Self-Paced Hours');
  }
  return pills;
}

/** #21 Visa / Relocation Abroad vs. Remote-From-PH Separator. */
export function detectRelocationVsPhRemote(job) {
  const text = `${job?.title || ''} ${job?.location || ''} ${job?.description || ''}`;
  if (/\b(?:relocation\s+(?:package|assistance|support|provided|to\s+[a-z]+)|visa\s+sponsorship\s+(?:available|provided)|willing\s+to\s+relocate\s+to)\b/i.test(text) && !isRemoteJob(job)) {
    return { kind: 'relocate', label: '✈️ Relocation / Visa Abroad' };
  }
  if (isRemoteJob(job) && countryPattern.test(text)) {
    return { kind: 'ph-remote', label: '🏠 Remote from PH' };
  }
  return null;
}

/** #12 Employer Hiring Velocity & Evergreen Repost Detector. */
export function computeEmployerVelocity(job, openCount = 1, now = Date.now()) {
  const ageDays = job?.date ? Math.max(0, (now - job.date) / 86400000) : 0;
  if (openCount >= 5 && ageDays <= 14) {
    return { kind: 'hot', label: `🔥 High Velocity (${openCount} open)` };
  }
  if (ageDays >= 32 || /\b(?:talent\s+pool|evergreen|rolling\s+basis|continuous\s+hiring)\b/i.test(`${job?.title || ''} ${job?.description || ''}`)) {
    return { kind: 'repost', label: '♻ Evergreen / Rolling' };
  }
  return null;
}

/** #18 "3 More Gates Like This" Similar Open Roles Recommender. */
export function findSimilarOpenJobs(targetJob, pool = [], limit = 3) {
  if (!targetJob || !Array.isArray(pool) || pool.length < 2) return [];
  const baseWords = new Set(usefulWords(`${targetJob.title || ''} ${(targetJob.description || '').slice(0, 600)}`));
  const titleWords = new Set(usefulWords(targetJob.title || ''));
  const scored = [];
  for (const candidate of pool) {
    if (!candidate || candidate.id === targetJob.id) continue;
    let score = 0;
    for (const w of usefulWords(candidate.title || '')) {
      if (titleWords.has(w)) score += 6;
      else if (baseWords.has(w)) score += 2;
    }
    if (isRemoteJob(candidate) === isRemoteJob(targetJob)) score += 2;
    if (candidate.company && candidate.company !== targetJob.company) score += 1;
    if (score >= 6) scored.push({ job: candidate, score });
  }
  scored.sort((a, b) => b.score - a.score || (b.job.date || 0) - (a.job.date || 0));
  return scored.slice(0, limit).map(x => x.job);
}

/** #24 24-Hour Manila (PHT) Overlap Window Calculator (returns active hours 0..23 in PHT). */
export function computePhtShiftWindow(job) {
  const text = `${job?.title || ''} ${job?.location || ''} ${job?.description || ''}`;
  if (/\b(?:async|asynchronous|self-paced|choose\s+your\s+own\s+hours|flexible\s+schedule|any\s+timezone)\b/i.test(text)) {
    return { mode: 'async', label: '⚡ Async / Self-Scheduled (Any PHT Hour)', activeHours: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], sleepSafe: true };
  }
  if (/\b(?:pst|pdt|pacific\s+time|california\s+hours|us\s+west)\b/i.test(text)) {
    return { mode: 'us-west', label: '🌙 US Pacific · ~12:00 AM – 8:00 AM PHT', activeHours: [0, 1, 2, 3, 4, 5, 6, 7], sleepSafe: false };
  }
  if (/\b(?:est|edt|eastern\s+time|new\s+york\s+hours|us\s+east)\b/i.test(text)) {
    return { mode: 'us-east', label: '🌙 US Eastern · ~9:00 PM – 5:00 AM PHT', activeHours: [21, 22, 23, 0, 1, 2, 3, 4], sleepSafe: false };
  }
  if (/\b(?:cst|cdt|central\s+time|mst|mdt)\b/i.test(text)) {
    return { mode: 'us-central', label: '🌙 US Central · ~10:00 PM – 6:00 AM PHT', activeHours: [22, 23, 0, 1, 2, 3, 4, 5], sleepSafe: false };
  }
  if (/\b(?:cet|cest|uk\s+hours|gmt\s*[+-]?[01]\b|bst|london|european\s+hours)\b/i.test(text)) {
    return { mode: 'eu-uk', label: '🌆 UK / Europe · ~3:00 PM – 11:00 PM PHT', activeHours: [15, 16, 17, 18, 19, 20, 21, 22], sleepSafe: true };
  }
  if (/\b(?:aest|aed|sydney|melbourne|australian\s+hours)\b/i.test(text)) {
    return { mode: 'au', label: '☀ Australia · ~7:00 AM – 3:00 PM PHT', activeHours: [7, 8, 9, 10, 11, 12, 13, 14], sleepSafe: true };
  }
  return { mode: 'ph-day', label: '☀ PH / APAC Daytime · ~9:00 AM – 6:00 PM PHT', activeHours: [9, 10, 11, 12, 13, 14, 15, 16, 17], sleepSafe: true };
}
