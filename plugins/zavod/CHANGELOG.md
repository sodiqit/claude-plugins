# Changelog

## [1.1.0](https://github.com/sodiqit/claude-plugins/compare/zavod-v1.0.0...zavod-v1.1.0) (2026-12-28)


### Features

* **zavod:** add retro ([#17](https://github.com/sodiqit/claude-plugins/issues/17)) ([f9c802b](https://github.com/sodiqit/claude-plugins/commit/f9c802bb2840d2f0deb8b4b07690340153ac406b))
* **zavod:** agent values name latest, a family or an alias, never a version ([#34](https://github.com/sodiqit/claude-plugins/issues/34)) ([4eaf160](https://github.com/sodiqit/claude-plugins/commit/4eaf1603ce020b8874a611c8097aae9942f4f22b))
* **zavod:** agents may call all skills except heavy ones ([#15](https://github.com/sodiqit/claude-plugins/issues/15)) ([9e443e9](https://github.com/sodiqit/claude-plugins/commit/9e443e9a0ad6bdb04826ea3845958eb779be7be3))
* **zavod:** formal-verification skill, one rule that must never break per call ([#35](https://github.com/sodiqit/claude-plugins/issues/35)) ([8f6aa56](https://github.com/sodiqit/claude-plugins/commit/8f6aa56f7d96b8ea8138b1763fe053efeb3e2cdc))
* **zavod:** prorab --rejected-findings and a real-input rule for findings ([#24](https://github.com/sodiqit/claude-plugins/issues/24)) ([102900b](https://github.com/sodiqit/claude-plugins/commit/102900b07c889bbf5151f0e25373538e23e9bf6a))
* **zavod:** prorab creates the final PR without waiting for ok ([#23](https://github.com/sodiqit/claude-plugins/issues/23)) ([610ee6a](https://github.com/sodiqit/claude-plugins/commit/610ee6a5666f905263be17b0d5005a7ba8ffc561))
* **zavod:** prorab executor runs the mutation tool once before hand-in ([#32](https://github.com/sodiqit/claude-plugins/issues/32)) ([62fc710](https://github.com/sodiqit/claude-plugins/commit/62fc710914e58c5f80008f9efbd3d0781a797123))
* **zavod:** prorab gives unclear code one rework round per ticket ([#38](https://github.com/sodiqit/claude-plugins/issues/38)) ([107f5d2](https://github.com/sodiqit/claude-plugins/commit/107f5d21e04dac876e8615444a8fee44ee0b5633))
* **zavod:** prorab keeps tickets as a stack of open PRs with --stack ([#44](https://github.com/sodiqit/claude-plugins/issues/44)) ([7237dca](https://github.com/sodiqit/claude-plugins/commit/7237dcae6e301559349088236648cdec3e35c747))
* **zavod:** prorab publishes the run overview and the visual diff to the feature PR ([#30](https://github.com/sodiqit/claude-plugins/issues/30)) ([89580f7](https://github.com/sodiqit/claude-plugins/commit/89580f7105afc626e504175f2602a3a767ffc348))
* **zavod:** prorab repairs unclear names, and a simplify pass runs before the final review ([#37](https://github.com/sodiqit/claude-plugins/issues/37)) ([a1f549b](https://github.com/sodiqit/claude-plugins/commit/a1f549b1f5a8b6f434ddae0828ae65c1fe79eec1))
* **zavod:** prorab report opens with the rule collisions the run settled ([#36](https://github.com/sodiqit/claude-plugins/issues/36)) ([35e65f6](https://github.com/sodiqit/claude-plugins/commit/35e65f60ce746251b8d0d6d368dc526c9666c226))
* **zavod:** retro --project includes that project's Kowalski ([#22](https://github.com/sodiqit/claude-plugins/issues/22)) ([b24f18d](https://github.com/sodiqit/claude-plugins/commit/b24f18dee99263e6fb73c210d992e5a7a20f00cc))
* **zavod:** retro per project, fixes by the correct ladder ([#21](https://github.com/sodiqit/claude-plugins/issues/21)) ([2f37621](https://github.com/sodiqit/claude-plugins/commit/2f3762114bbbf898f2c33194f5d2c4f701fb41e3))
* **zavod:** write agent briefs with writing-for-agents ([#19](https://github.com/sodiqit/claude-plugins/issues/19)) ([ec04ed3](https://github.com/sodiqit/claude-plugins/commit/ec04ed3f20e33cf0e2304c0deb1a497b90f17742))
* **zavod:** write PR prose with technical-writing ([#18](https://github.com/sodiqit/claude-plugins/issues/18)) ([1865ceb](https://github.com/sodiqit/claude-plugins/commit/1865ceb89947ac4b536a6bf3284adce93df03343))
* **zavod:** x-search article command reads X Articles as Markdown ([#25](https://github.com/sodiqit/claude-plugins/issues/25)) ([a28089b](https://github.com/sodiqit/claude-plugins/commit/a28089b1dda372de9e665d7058ce9426d4c6feee))


### Bug Fixes

* **zavod:** apply the verified prorab audit fixes ([#27](https://github.com/sodiqit/claude-plugins/issues/27)) ([07ee177](https://github.com/sodiqit/claude-plugins/commit/07ee177df70028e199f74d9dda5f2be9a840341d))
* **zavod:** close the prorab PR [#27](https://github.com/sodiqit/claude-plugins/issues/27) review findings ([#28](https://github.com/sodiqit/claude-plugins/issues/28)) ([b77b872](https://github.com/sodiqit/claude-plugins/commit/b77b872e26af122608305b51d73e268402dc2009))
* **zavod:** prorab brain always starts on effort high ([#40](https://github.com/sodiqit/claude-plugins/issues/40)) ([7b9af60](https://github.com/sodiqit/claude-plugins/commit/7b9af60b8e84c4fa7c5162580358038a363ec374))
* **zavod:** prorab clips visual-diff shots to the window width ([#31](https://github.com/sodiqit/claude-plugins/issues/31)) ([361c1f4](https://github.com/sodiqit/claude-plugins/commit/361c1f4bc4bc2aa2dced0bc2aab95a5a4dda84c7))
* **zavod:** retro start script, Orca waits, source paths for installed skills ([#20](https://github.com/sodiqit/claude-plugins/issues/20)) ([c75fd0f](https://github.com/sodiqit/claude-plugins/commit/c75fd0f06908cf0a81f3f83563772fa44209a375))
* **zavod:** simplify scan survives a stop, and its evaluator sees each proof fail ([#39](https://github.com/sodiqit/claude-plugins/issues/39)) ([b84ccb0](https://github.com/sodiqit/claude-plugins/commit/b84ccb051655aa738ef26b611a2fa5ccd649a186))

## [1.0.0](https://github.com/sodiqit/claude-plugins/compare/zavod-v0.1.1...zavod-v1.0.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* **zavod:** interactive-diagram absorbs paper-diagram ([#12](https://github.com/sodiqit/claude-plugins/issues/12))
* **zavod:** rename orchestrate-orca to prorab ([#10](https://github.com/sodiqit/claude-plugins/issues/10))

### Features

* **zavod:** add audit-swarm, fusion, x-search ([#13](https://github.com/sodiqit/claude-plugins/issues/13)) ([64e9eef](https://github.com/sodiqit/claude-plugins/commit/64e9eef97db624de70bdc72a2f67883bc2af4743))
* **zavod:** add code-review and architecture-review skills ([#6](https://github.com/sodiqit/claude-plugins/issues/6)) ([b049205](https://github.com/sodiqit/claude-plugins/commit/b04920578c44b151ddf794a5c078f5ae49a50871))
* **zavod:** add orchestrate-orca skill ([#4](https://github.com/sodiqit/claude-plugins/issues/4)) ([dea0680](https://github.com/sodiqit/claude-plugins/commit/dea068062081332db7c8240cb8f4eeed4bee4aa6))
* **zavod:** add write-spec, write-tickets, interactive-diagram ([#11](https://github.com/sodiqit/claude-plugins/issues/11)) ([35bd226](https://github.com/sodiqit/claude-plugins/commit/35bd226162a2b7201fb1d9c507483ab357c303d4))
* **zavod:** align plugin metadata and skill invocation with mattpocock/skills ([#8](https://github.com/sodiqit/claude-plugins/issues/8)) ([84299b3](https://github.com/sodiqit/claude-plugins/commit/84299b35b084453f7d76b5fdc8f9739183d43b8e))
* **zavod:** interactive-diagram absorbs paper-diagram ([#12](https://github.com/sodiqit/claude-plugins/issues/12)) ([2960245](https://github.com/sodiqit/claude-plugins/commit/296024551d82580f6fd5a6cde20af8bb6f27ec74))
* **zavod:** rename orchestrate-orca to prorab ([#10](https://github.com/sodiqit/claude-plugins/issues/10)) ([91e8016](https://github.com/sodiqit/claude-plugins/commit/91e80163add2fc8bdb1fbcb6fa0436ca51816949))
* **zavod:** vendor used third-party skills ([#14](https://github.com/sodiqit/claude-plugins/issues/14)) ([b0db29a](https://github.com/sodiqit/claude-plugins/commit/b0db29a7907b7038e2f399c9b55525a8a82b1db8))


### Bug Fixes

* **zavod:** call skills by bare name for skills-CLI installs ([#9](https://github.com/sodiqit/claude-plugins/issues/9)) ([bf10bf9](https://github.com/sodiqit/claude-plugins/commit/bf10bf9d05f8542df9a2bc7480ea1341058de139))
* **zavod:** carry the medium-effort defaults into orchestrate-orca ([#7](https://github.com/sodiqit/claude-plugins/issues/7)) ([8d7928f](https://github.com/sodiqit/claude-plugins/commit/8d7928f1e803bd1de07c628b638c15e062ebda23))
