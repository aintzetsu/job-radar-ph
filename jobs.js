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
  const response = await fetcher(feed.url, { signal: AbortSignal.timeout(5500), credentials: 'omit', cache: 'default' });
  if (!response.ok) throw new Error('Job feed returned ' + response.status);
  const data = await response.json();
  const items = feed.provider === 'lever' ? data : data.jobs;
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

const payCurrency = String.raw`(?:[₱$€£]|\b(?:PHP|USD|EUR|GBP)\b)`;
const payAmount = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[ \t]*[kK])?(?![\w]|[,.]\d)`;
const payPeriod = String.raw`(?:hours?|hrs?|months?|mos?|years?|yrs?|annum)`;
const payPattern = new RegExp([
  String.raw`(?<currency>${payCurrency})[ \t]*(?<amount>${payAmount})`,
  String.raw`(?:[ \t]*(?:[-–—]|to)[ \t]*(?:${payCurrency}[ \t]*)?${payAmount})?`,
  String.raw`(?:[ \t]+(?<unitCurrency>PHP|USD|EUR|GBP)\b)?`,
  String.raw`(?:[ \t]*(?:per[ \t]+|\/[ \t]*)(?<period>${payPeriod})\b)?`,
].join(''), 'gi');

function findCompensation(description) {
  const text = String(description || '');
  let best = null;
  for (const match of text.matchAll(payPattern)) {
    const before = text.slice(Math.max(0, match.index - 100), match.index);
    const context = before.split(/(?<=[.!?])\s+/).at(-1);
    const salaryContext = /\b(?:base salary|salary|wage|pay|compensation|hourly rate)\b/i.test(context);
    const differentAmount = /\b(?:raised|funding|revenue|commission on deals|valuation)\b[^.!?]{0,54}$/i.test(context);
    if (differentAmount && !match.groups.period) continue;
    const score = (salaryContext ? 2 : 0) + (match.groups.period ? 4 : 0);
    if (best && best.score >= score) continue;
    const after = text.slice(match.index + match[0].length);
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

function keywordScore(job, keyword, searchScope) {
  if (!keyword) return 1;
  if (['title', 'employer', 'skill'].includes(searchScope)) {
    const fields = { title: job.title, employer: job.company, skill: job.description };
    const tokens = text => String(text || '').toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#]*/gu) || [];
    const query = tokens(keyword);
    const available = new Set(tokens(fields[searchScope]));
    return query.length && query.every(term => available.has(term)) ? 16 : 0;
  }
  const title = job.title.toLowerCase();
  const content = job.description.toLowerCase();
  if (title.includes(keyword.toLowerCase())) return 16;
  if (keyword.length >= 3 && String(job.company || '').toLowerCase().includes(keyword.toLowerCase())) return 8;
  const known = roleGroups.find(([label]) => label.toLowerCase() === keyword.toLowerCase());
  if (known) {
    if (groupCount(title, known[1])) return 12;
    if (groupCount(content, known[1])) return 4;
  }
  const terms = usefulWords(keyword);
  if (!terms.length) return 0;
  const titleWords = new Set(words(title));
  const descriptionWords = new Set(words(content));
  if (terms.every(term => titleWords.has(term))) return 10;
  if (terms.every(term => titleWords.has(term) || descriptionWords.has(term))) return 3;
  return 0;
}

const foreignLanguagePattern =
  /\b(estonian|german|french|spanish|japanese|korean|mandarin|cantonese|arabic|portuguese|italian|dutch|polish|russian|turkish|vietnamese|thai|indonesian|bahasa|hindi|swedish|norwegian|danish|finnish|czech|hungarian|romanian|greek|hebrew|ukrainian|urdu|bengali|tamil|telugu)\b/i;

function resumeScore(job, profile) {
  if (!profile) return 0;
  const title = new Set(usefulWords(job.title));
  const content = new Set(usefulWords(job.description));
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
  const multiplier = { '$': 58, USD: 58, '€': 62, EUR: 62, '₱': 1, PHP: 1 }[currency];
  if (!multiplier) return null;
  let amount = Number(pay.amount.replace(/[,\sk]/gi, ''));
  if (/k$/i.test(pay.amount)) amount *= 1000;
  const period = pay.period?.toLowerCase() || '';
  const isHourly = /^(?:hr|hour)/.test(period);
  const isAnnual = /^(?:yr|year|annum)/.test(period) || (!period && multiplier > 1 && amount >= 15000);
  if (isHourly) amount *= 160;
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
  if (/(?:t\.me\/|telegram\s*(?:only|id|@)|whatsapp\s*(?:only|number)|dm\s+on\s+telegram)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Messaging-only hiring', detail: 'Mentions Telegram/WhatsApp contact — verify company domain before sharing IDs.' });
  }
  if (/(?:registration fee|training fee|pay for training|equipment deposit|security deposit|processing fee|buy your own equipment|wire transfer|crypto wallet)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Fee / Payment red flag', detail: 'Mentions an upfront fee, deposit, or crypto/wire payment — legitimate employers never charge applicants.' });
  }
  if (/(?:unpaid test|unpaid trial|unpaid assessment|free sample work)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Unpaid test work', detail: 'Mentions an unpaid trial or sample task.' });
  }
  if (/(?:100%\s*commission|commission[- ]only|no base salary|unpaid internship)/i.test(text)) {
    flags.push({ level: 'warn', label: 'Commission / Unpaid role', detail: 'Listed as commission-only or unpaid — confirm fixed base compensation before applying.' });
  }
  if (job?.date > 0 && now - job.date > 45 * 86400000) {
    const daysOld = Math.floor((now - job.date) / 86400000);
    const label = daysOld >= 60 ? 'Stale 60d+ (Ghost risk)' : 'Stale 45d+ (Ghost risk)';
    flags.push({ level: 'info', label, detail: `Listed ${daysOld} days ago — check if still actively hiring.` });
  }
  return flags;
}

export function dedupeJobs(jobs) {
  return mergeListings(jobs);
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
  const pays = [];
  for (const job of jobs) {
    const p = parseCompensationPhp(job.description);
    if (p && p.phpMonthly >= 10000 && p.phpMonthly <= 1500000) pays.push(p.phpMonthly);
  }
  if (pays.length < 3) return 0;
  pays.sort((a, b) => a - b);
  return pays[Math.floor(pays.length / 2)];
}

export function extractTopSkills(jobs, limit = 10) {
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
    for (const j of jobs) {
      if (re.test(`${j.title || ''} ${(j.description || '').slice(0, 600)}`)) count++;
    }
    return { label, count };
  });
  return counts.filter(c => c.count > 0).sort((a, b) => b.count - a.count).slice(0, limit);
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
    timezone = 'all',
    level = 'all',
    contractType = 'all',
    minPayPhp = 0,
    hasPayOnly = false,
    phExplicitOnly = false,
    hiddenIds = null,
    profile = null,
    sort = 'match',
    now = Date.now(),
  }
) {
  const alternatives = String(keyword || '').split(/\s+OR\s+/).map(term => term.trim()).filter(Boolean);
  const excludeTerms = String(exclude || '')
    .toLowerCase()
    .split(/[\s,]+/)
    .map(t => t.replace(/^-+/, '').trim())
    .filter(Boolean);

  return jobs
    .filter(job => {
      if (hiddenIds?.size && postingKeys(job).some(id => hiddenIds.has(id))) return false;
      if (!locationMatches(job, location)) return false;
      if (source && source !== 'all' && job.source !== source && !job.alsoOn?.includes(source)) return false;
      if (workMode === 'remote' && !isRemoteJob(job)) return false;
      if (workMode === 'onsite' && isRemoteJob(job)) return false;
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
      return {
        job,
        keywordMatch: scores.length ? Math.max(...scores.map(item => item.score)) : 1,
        keywordHits: alternatives.length > 1 ? scores.filter(item => item.score > 0).map(item => item.term) : [],
        resumeMatch: resumeScore(job, profile),
        payMonthly: sort === 'pay' ? parseCompensationPhp(job.description)?.phpMonthly || 0 : 0,
      };
    })
    .filter(item => item.keywordMatch && (!profile || item.resumeMatch >= 5))
    .sort((a, b) => {
      const byDate = (b.job.date || 0) - (a.job.date || 0);
      const byMatch = b.resumeMatch + b.keywordMatch - (a.resumeMatch + a.keywordMatch);
      if (sort === 'pay') return b.payMonthly - a.payMonthly || byMatch || byDate;
      if (sort === 'company') return a.job.company.localeCompare(b.job.company) || byMatch || byDate;
      if (sort === 'smart') {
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
        const aSmart = a.resumeMatch + a.keywordMatch + recencyPts(a.job.date);
        const bSmart = b.resumeMatch + b.keywordMatch + recencyPts(b.job.date);
        return bSmart - aSmart || byDate || byMatch;
      }
      return sort === 'recent' ? byDate || byMatch : byMatch || byDate;
    });
}
