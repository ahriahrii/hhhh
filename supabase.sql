create table if not exists public.gift_survey_v2 (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 guardian_consent boolean not null check (guardian_consent),
 "좋아하는 영어" text not null check (char_length("좋아하는 영어") <= 200),
 "좋아하는 영어두번째" text not null check (char_length("좋아하는 영어두번째") <= 200),
 "닉네임" text not null check (char_length("닉네임") <= 200),
 "사랑합니다" text not null check (char_length("사랑합니다") <= 200),
 "좋아하는캐릭터" text not null check (char_length("좋아하는캐릭터") <= 200),
 "좋아하는숫자" text not null check (char_length("좋아하는숫자") <= 200),
 "천사숫자" text not null check (char_length("천사숫자") <= 200),
 "쓰는곳" text not null check (char_length("쓰는곳") <= 200),
 "휴대폰번호" text not null check (char_length("휴대폰번호") <= 200)
);
alter table public.gift_survey_v2 enable row level security;
revoke all on public.gift_survey_v2 from anon, authenticated;
grant insert, select on public.gift_survey_v2 to service_role;
