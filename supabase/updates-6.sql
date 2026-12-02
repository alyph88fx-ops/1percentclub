-- 1 Percent Club: milestones for the renamed stages (The Fundamentals, The Headline, The Storyline, The 1%).
-- Run once in Supabase: SQL Editor → New query → paste this file → Run. Safe to run again.
-- Same milestone ids, so members keep the milestones they have already ticked.
update public.milestones set title = 'Read Headline and Storyline', stage = 1, sort = 1 where id = 's1-read';
update public.milestones set title = 'Pass the leverage quiz', stage = 1, sort = 2 where id = 's1-quiz';
update public.milestones set title = 'Size your first demo trade at 1% risk', stage = 1, sort = 3 where id = 's1-size';
update public.milestones set title = 'Mark the week''s USD red-folder news', stage = 2, sort = 1 where id = 's2-mark';
update public.milestones set title = 'Track gold, oil and the dollar through 3 news releases', stage = 2, sort = 2 where id = 's2-sd';
update public.milestones set title = 'Journal 20 news-day demo trades', stage = 2, sort = 3 where id = 's2-log';
update public.milestones set title = 'Pass the Headline exam', stage = 2, sort = 4 where id = 's2-exam';
update public.milestones set title = 'Map structure and liquidity on 3 pairs', stage = 3, sort = 1 where id = 's3-dd';
update public.milestones set title = 'Write your Storyline trading plan', stage = 3, sort = 2 where id = 's3-plan';
update public.milestones set title = 'Backtest 100 trades with your plan', stage = 3, sort = 3 where id = 's3-backtest';
