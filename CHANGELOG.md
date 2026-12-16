# [2.0.0](https://github.com/joancubillo95/movies-api/compare/v1.6.1...v2.0.0) (2026-12-16)


### Features

* paginate movie and user listings ([00b6255](https://github.com/joancubillo95/movies-api/commit/00b62553f1ef791eb41b650065e397e7d4f65f41))


### BREAKING CHANGES

* GET /api/v1/movie and GET /api/v1/user now return
{ data, pagination } instead of a bare array, and an empty list
returns 200 instead of 404.

## [1.6.1](https://github.com/joancubillo95/movies-api/compare/v1.6.0...v1.6.1) (2026-12-14)


### Bug Fixes

* exclude swagger ui from global rate limit ([3d13d7a](https://github.com/joancubillo95/movies-api/commit/3d13d7a8e6566a4469a90f4a929f7c6363a6b09a))

# [1.6.0](https://github.com/joancubillo95/movies-api/compare/v1.5.1...v1.6.0) (2026-12-14)


### Features

* make health endpoint public ([59e761c](https://github.com/joancubillo95/movies-api/commit/59e761cd5b78995a1b13c58efbd726ae34f29198))

## [1.5.1](https://github.com/joancubillo95/movies-api/compare/v1.5.0...v1.5.1) (2026-12-14)


### Bug Fixes

* allow same-origin requests and configurable cors origins ([160ca2a](https://github.com/joancubillo95/movies-api/commit/160ca2aa0e3ec858173e7c143428c6a6173a3c4a))
* use relative server url in swagger ([eef07da](https://github.com/joancubillo95/movies-api/commit/eef07dac1f5f8340bfe0cf12a91a971d34cc5784))

# [1.5.0](https://github.com/joancubillo95/movies-api/compare/v1.4.0...v1.5.0) (2026-12-13)


### Features

* add demo admin seed ([120a3fa](https://github.com/joancubillo95/movies-api/commit/120a3fad2868e4ae02c6b6c86e1e5001de81892c))

# [1.4.0](https://github.com/joancubillo95/movies-api/compare/v1.3.1...v1.4.0) (2026-12-13)


### Bug Fixes

* add missing .js extension in config imports ([b1d80be](https://github.com/joancubillo95/movies-api/commit/b1d80be2309d514158fb94bfad46bcc3cc00fb5e))


### Features

* add docker compose setup ([6417722](https://github.com/joancubillo95/movies-api/commit/641772252ad6958f0e3cd4127f798312802b0d1c))

## [1.3.1](https://github.com/joancubillo95/movies-api/compare/v1.3.0...v1.3.1) (2026-12-13)


### Bug Fixes

* validate env vars per db driver ([0b1aaac](https://github.com/joancubillo95/movies-api/commit/0b1aaac7e6ce8aa42a6e78d922d9e0956c66f0ba))

# [1.3.0](https://github.com/joancubillo95/movies-api/compare/v1.2.16...v1.3.0) (2026-12-13)


### Features

* add helmet security headers ([7398f1f](https://github.com/joancubillo95/movies-api/commit/7398f1fc7bd1e336de959de67ea2c28bcf4e85c9))
* rate limit login attempts ([7a8ee81](https://github.com/joancubillo95/movies-api/commit/7a8ee81503ec23d72cbceccdf9c2f2bceb97b3a3))

## [1.2.16](https://github.com/joancubillo95/movies-api/compare/v1.2.15...v1.2.16) (2026-12-12)


### Bug Fixes

* enforce case-insensitive unique usernames ([3ce3b12](https://github.com/joancubillo95/movies-api/commit/3ce3b1260a97a2f2718b1d6064b51c57a2800f56))
* retry mssql connection after failure ([a2bf1e8](https://github.com/joancubillo95/movies-api/commit/a2bf1e845ea169aec7d1833b4a1c5ab2b41ba3f4))
* return 500 instead of 401 when login fails for non-credential ([d7a8bf7](https://github.com/joancubillo95/movies-api/commit/d7a8bf7173927177f87d0f9bc3d04bc799b2fafd))
* validate movie genres, year and poster URL ([d639422](https://github.com/joancubillo95/movies-api/commit/d6394226d347ec01a82d57668ad53706ab7d6f52))

## [1.2.15](https://github.com/joancubillo95/movies-api/compare/v1.2.14...v1.2.15) (2026-12-12)


### Bug Fixes

* return 401 on invalid login ([dd074f2](https://github.com/joancubillo95/movies-api/commit/dd074f260bc7b549659fe529b43faefb96fc6054))

## [1.2.14](https://github.com/joancubillo95/movies-api/compare/v1.2.13...v1.2.14) (2026-12-10)


### Bug Fixes

* retry mssql connection after failure ([023da9b](https://github.com/joancubillo95/movies-api/commit/023da9b38aa8a3eeb9ef47ee7841c664af3f6b02))
* retry mssql connection after failure ([58bd04e](https://github.com/joancubillo95/movies-api/commit/58bd04eb65ef3e80cdc63f9abe00bdee16713c3e))

## [1.2.13](https://github.com/joancubillo95/movies-api/compare/v1.2.12...v1.2.13) (2026-12-10)


### Bug Fixes

* return 500 instead of 401 when login fails ([2d93a1a](https://github.com/joancubillo95/movies-api/commit/2d93a1a5c05e637b05543958ba3becf09a4f4aaa))
* return 500 instead of 401 when login fails for non-credential reasons ([02516b6](https://github.com/joancubillo95/movies-api/commit/02516b6d6cef286e47f2dcf7d83490e44b5ed693))

## [1.2.12](https://github.com/joancubillo95/movies-api/compare/v1.2.11...v1.2.12) (2026-12-10)


### Bug Fixes

* enforce case-insensitive unique usernames ([deaabc5](https://github.com/joancubillo95/movies-api/commit/deaabc503e1f3a19d74ce08a733ed0b3f1741dc1))
* enforce case-insensitive unique usernames ([8f360db](https://github.com/joancubillo95/movies-api/commit/8f360db1061589cf8210d26132cbb62a5eae94de))

## [1.2.11](https://github.com/joancubillo95/movies-api/compare/v1.2.10...v1.2.11) (2026-12-10)


### Bug Fixes

* validate movie genres, year and poster URL ([59ca866](https://github.com/joancubillo95/movies-api/commit/59ca86678dfa648b63598f78a39a6b4fe63c027b))
* validate movie genres, year and poster URL ([d294eaf](https://github.com/joancubillo95/movies-api/commit/d294eafdcdcde9c410cb1ad2d85ddc5e092e1830))

## [1.2.10](https://github.com/joancubillo95/movies-api/compare/v1.2.9...v1.2.10) (2026-12-09)


### Bug Fixes

* handle idle PostgreSQL client errors ([#55](https://github.com/joancubillo95/movies-api/issues/55)) ([4608b7a](https://github.com/joancubillo95/movies-api/commit/4608b7aa28da3921c3424dab670edac454d2b3a1))
* handle rate 0, empty bodies and unknown ids in movie updates ([#70](https://github.com/joancubillo95/movies-api/issues/70)) ([91ff736](https://github.com/joancubillo95/movies-api/commit/91ff7368da00d1eb57436ccba20885de25ab723f))
* history ([356318e](https://github.com/joancubillo95/movies-api/commit/356318e2e56deef5a9a2e88ddf271c17c1c7eddf))
* log errors in production ([#63](https://github.com/joancubillo95/movies-api/issues/63)) ([b9fa890](https://github.com/joancubillo95/movies-api/commit/b9fa89098dfd85edaed152788e8ec000ae36fb93))
* require different JWT secrets ([#59](https://github.com/joancubillo95/movies-api/issues/59)) ([fe86ec3](https://github.com/joancubillo95/movies-api/commit/fe86ec3ee351364c7732128c9d035526eb444b53))
* require different JWT secrets ([#61](https://github.com/joancubillo95/movies-api/issues/61)) ([3d25db4](https://github.com/joancubillo95/movies-api/commit/3d25db4d6b7757be6d029258d4ad80e2d78bb541)), closes [#52](https://github.com/joancubillo95/movies-api/issues/52) [#51](https://github.com/joancubillo95/movies-api/issues/51) [#58](https://github.com/joancubillo95/movies-api/issues/58)
* return 400 for invalid client input ([#65](https://github.com/joancubillo95/movies-api/issues/65)) ([856a3d3](https://github.com/joancubillo95/movies-api/commit/856a3d3801ff36a51b118b820ad2f08b013992b5))
* separate access and refresh token identities ([488acc8](https://github.com/joancubillo95/movies-api/commit/488acc8c0eade01330086470df424a9d7d4461d2))

## [1.2.9](https://github.com/joancubillo95/movies-api/compare/v1.2.8...v1.2.9) (2026-12-09)


### Bug Fixes

* return 400 for invalid client input ([c87eaac](https://github.com/joancubillo95/movies-api/commit/c87eaacf2dc6547639cf764a2f97620f9237255d)), closes [#51](https://github.com/joancubillo95/movies-api/issues/51) [#53](https://github.com/joancubillo95/movies-api/issues/53) [#55](https://github.com/joancubillo95/movies-api/issues/55) [#52](https://github.com/joancubillo95/movies-api/issues/52)

## [1.2.8](https://github.com/joancubillo95/movies-api/compare/v1.2.7...v1.2.8) (2026-12-09)


### Bug Fixes

* log errors in production ([1b3d9b7](https://github.com/joancubillo95/movies-api/commit/1b3d9b728f8e736cd052771a5a37a1557ce42a8b)), closes [#51](https://github.com/joancubillo95/movies-api/issues/51) [#53](https://github.com/joancubillo95/movies-api/issues/53) [#55](https://github.com/joancubillo95/movies-api/issues/55) [#52](https://github.com/joancubillo95/movies-api/issues/52)

## [1.2.7](https://github.com/joancubillo95/movies-api/compare/v1.2.6...v1.2.7) (2026-12-09)


### Bug Fixes

* require different JWT secrets ([#62](https://github.com/joancubillo95/movies-api/issues/62)) ([1f92c37](https://github.com/joancubillo95/movies-api/commit/1f92c37371754b8c792ff1510a6c173e0b60f2b5)), closes [#51](https://github.com/joancubillo95/movies-api/issues/51) [#53](https://github.com/joancubillo95/movies-api/issues/53) [#55](https://github.com/joancubillo95/movies-api/issues/55) [#52](https://github.com/joancubillo95/movies-api/issues/52)

## [1.2.6](https://github.com/joancubillo95/movies-api/compare/v1.2.5...v1.2.6) (2026-12-06)


### Bug Fixes

* require different JWT secrets ([23b4afd](https://github.com/joancubillo95/movies-api/commit/23b4afd3ef9f71d4136bc7b2e94bcf138fe7a09b)), closes [#51](https://github.com/joancubillo95/movies-api/issues/51) [#53](https://github.com/joancubillo95/movies-api/issues/53) [#55](https://github.com/joancubillo95/movies-api/issues/55) [#52](https://github.com/joancubillo95/movies-api/issues/52)

## [1.2.5](https://github.com/joancubillo95/movies-api/compare/v1.2.4...v1.2.5) (2026-12-06)


### Bug Fixes

* handle idle PostgreSQL client errors ([20cb1b8](https://github.com/joancubillo95/movies-api/commit/20cb1b8b37ff8c8ee4e644d90df3c02b3fb2fdd9)), closes [#51](https://github.com/joancubillo95/movies-api/issues/51)

## [1.2.4](https://github.com/joancubillo95/movies-api/compare/v1.2.3...v1.2.4) (2026-11-26)


### Bug Fixes

* fix major cves ([63cf080](https://github.com/joancubillo95/movies-api/commit/63cf080b5352a24d8cfec4d5e77f04f7240a1166))
* separate access and refresh token identities ([5fab19f](https://github.com/joancubillo95/movies-api/commit/5fab19f2359a655868c0f0fa8c46a813020504e2))
* separate access and refresh token identities ([0818959](https://github.com/joancubillo95/movies-api/commit/0818959b8654d86da944bbc819075ac740e3dbb7))

## [1.2.3](https://github.com/joancubillo95/movies-api/compare/v1.2.2...v1.2.3) (2026-11-26)


### Bug Fixes

* fix major cves ([c32ef52](https://github.com/joancubillo95/movies-api/commit/c32ef52d87a78a297e8d134ee5e2d7eba1343162))
* major cves ([561ef81](https://github.com/joancubillo95/movies-api/commit/561ef81c5b21ee01853fd7c93e79e086c66028f1))
* make database initialization non-destructive ([2d5048c](https://github.com/joancubillo95/movies-api/commit/2d5048cdfd856f754caf35b6a87b3681a547fed3))

## [1.2.2](https://github.com/joancubillo95/movies-api/compare/v1.2.1...v1.2.2) (2026-11-26)


### Bug Fixes

* db initialization ([964afe1](https://github.com/joancubillo95/movies-api/commit/964afe19ed92736f2ae1b93a5d0f05d7c703a1f5))
* make database initialization non-destructive ([8f95c4c](https://github.com/joancubillo95/movies-api/commit/8f95c4cf07054e460df2a14171fee15051401a63))
* remove dummy hash ([f795158](https://github.com/joancubillo95/movies-api/commit/f795158e838c1eddd384cfc7d625ab163c384031))

## [1.2.1](https://github.com/joancubillo95/movies-api/compare/v1.2.0...v1.2.1) (2026-11-26)


### Bug Fixes

* refresh token ([#26](https://github.com/joancubillo95/movies-api/issues/26)) ([e6f35d3](https://github.com/joancubillo95/movies-api/commit/e6f35d3e2a760c6af7924da9b0d46b8049a75bfb))
* remove dummy hash ([4f2ec71](https://github.com/joancubillo95/movies-api/commit/4f2ec717b5bbf7306c12f49bef155fa7900d8df5))
* remove dummy hash ([8e8f3c6](https://github.com/joancubillo95/movies-api/commit/8e8f3c63af2e42bfa3c3e81c30e4bd92670c2a60))

# [1.2.0](https://github.com/joancubillo95/movies-api/compare/v1.1.0...v1.2.0) (2026-11-26)


### Bug Fixes

* refresh token ([#27](https://github.com/joancubillo95/movies-api/issues/27)) ([c36fe8c](https://github.com/joancubillo95/movies-api/commit/c36fe8cd1618552396d97d03da00dc78e7bd6a47))


### Features

* ci optimization ([#32](https://github.com/joancubillo95/movies-api/issues/32)) ([e77725c](https://github.com/joancubillo95/movies-api/commit/e77725c151ae2000f858f5294b37137d83d8fa4e))
* refine ci GitHub Actions workflow ([a2353f2](https://github.com/joancubillo95/movies-api/commit/a2353f275a5e658dc08b83b7743f15b2e4f6e2e8))
* update ci workflow ([ca60852](https://github.com/joancubillo95/movies-api/commit/ca6085246b52cf4bec25f6fe15bc00784bf36afe))

# [1.1.0](https://github.com/joancubillo95/movies-api/compare/v1.0.5...v1.1.0) (2026-11-20)


### Features

* add SQL Server users and auth support ([#23](https://github.com/joancubillo95/movies-api/issues/23)) ([f3eb5df](https://github.com/joancubillo95/movies-api/commit/f3eb5df53d172b52ddc719fcf60e45b3d679e88a))

## [1.0.5](https://github.com/joancubillo95/movies-api/compare/v1.0.4...v1.0.5) (2026-11-19)


### Bug Fixes

* resolve known bugs in users, auth and mssql entry point ([#20](https://github.com/joancubillo95/movies-api/issues/20)) ([93616d3](https://github.com/joancubillo95/movies-api/commit/93616d3af90c1d3b27981f160d90eb98242acbb5))

## [1.0.4](https://github.com/joancubillo95/movies-api/compare/v1.0.3...v1.0.4) (2026-11-14)


### Bug Fixes

* semantic release update readme file ([#19](https://github.com/joancubillo95/movies-api/issues/19)) ([b60fc09](https://github.com/joancubillo95/movies-api/commit/b60fc0944b83835a59681da95005783518d99444))

## [1.0.3](https://github.com/joancubillo95/movies-api/compare/v1.0.2...v1.0.3) (2026-11-11)


### Bug Fixes

* dummy commit ([#18](https://github.com/joancubillo95/movies-api/issues/18)) ([a222674](https://github.com/joancubillo95/movies-api/commit/a2226746d1f94f4ec13764b9d807eeb3b13bfda8))

## [1.0.2](https://github.com/joancubillo95/movies-api/compare/v1.0.1...v1.0.2) (2026-11-10)


### Bug Fixes

* update env example and readme file ([#16](https://github.com/joancubillo95/movies-api/issues/16)) ([04fe756](https://github.com/joancubillo95/movies-api/commit/04fe756bb8c3dce4457afe1d203285b32a502069))

## [1.0.1](https://github.com/joancubillo95/movies-api/compare/v1.0.0...v1.0.1) (2026-11-10)


### Bug Fixes

* minor fix ([#15](https://github.com/joancubillo95/movies-api/issues/15)) ([c49bf2d](https://github.com/joancubillo95/movies-api/commit/c49bf2d93226e8ce2f3075866fdc37da083881dc))

# 1.0.0 (2026-11-10)


### Bug Fixes

* file extension ([3cd8975](https://github.com/joancubillo95/movies-api/commit/3cd89752543084ff7eeb03b7ef122d549122fdce))
* inject env at runtime and run Docker container as non-root ([67b227a](https://github.com/joancubillo95/movies-api/commit/67b227a55aba9b16778887122c6f210702d18f74))
* update semantic versioning  ([#14](https://github.com/joancubillo95/movies-api/issues/14)) ([26a64fc](https://github.com/joancubillo95/movies-api/commit/26a64fcf40e3d0a36846bc091bf877b003074294))
