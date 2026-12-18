import projectLicense from '../LICENSE?raw';
// The notices live under docs/ with the rest of the documentation; LICENSE
// stays at the root, where a licence-detecting host looks for it. Both are
// INLINED INTO THE BUILD from here, which is the whole reason a copy of
// Fairway.html carries its own licences: moving either file without fixing
// this line does not fail a test, it fails the build.
import thirdPartyNotices from '../docs/THIRD_PARTY_NOTICES.txt?raw';
import {fairwayAim,makeFlyover,makeMenuPass,makeHoleSweep,makeIntroPath} from './camera-tours.js';
import {introWanted,introTimes,introCard,introCardUp,introKey,createIntro} from './hole-intro.js';
import {roundSeason,SEASONS} from './seasons.js';
import {quietRightClick} from './quiet-right-click.js';
import {graphicsLost} from './graphics-lost.js';
import {LANDSCAPES,currentKey} from './regions.js';
import {REPLAY_HOLD_SECONDS,SHOT_HOLD_SECONDS,HOLED_HOLD_SECONDS,REVIEW_HOLD_SECONDS,HOLE_REVEAL_MS,replayFinished,shotSettled,shotDistance,momentHold} from './presentation.js';
import {planShotCamera,planReview} from './tv-camera.js';
import {aimTarget,localWind} from './shot-visuals.js';
import {playsLike} from './plays-like.js';
import {mapPosition,mapPoint,zoomAbout,panBy,MAP_NAV_NONE,MAP_ZOOM_MIN} from './course-map.js';
import {planCourse,planScorecard,playCameraMode,aimDelta} from './course-plan.js';
import {TEE_ORDER,GENERATED_TEES,courseSets,teeFor,teeOn,teeName,isTee} from './tees.js';
import {listRounds,findRound,saveRound,deleteRound,renameRound,suggestName,MAX_ROUNDS} from './round-library.js';
import {turfConfig,rollDeceleration,FIRMNESS,FIRMNESS_NAMES,FIRMNESS_LABELS,FIRMNESS_LINES,firmnessValue,firmnessName,CONDITION_PRESETS,presetOf,STIMP_RANGE,stimpWord} from './turf.js';
import './style.css';
import './ui-kit.css';
import './round-hud.css';
import './ui-screens.css';
import './ui-sheets.css';
import './round-phone.css';
import './ui-windows.css';
import './ui-motion.css';
import {createIcons,icons} from 'lucide';
import {GolfView,drawMap} from './renderer.js';
import {TIME_RATES,RATE_LABELS,PRESETS,formatClock,phaseName,PHASE_ICONS,solarState,saveDaylight,localHour,wrapHour,showcaseHour,roundHour} from './daylight.js';
import {generateCourse,generateWorld,generateWorldSteps,DEFAULT_COURSE,BIOMES} from './course.js';
import {makeGridPool} from './gen-pool.js';
import {Round,playsWith,FORMATS} from './game.js';
import {parOf,teesOf,shortOn,shortTeesAllowed} from './short-tees.js';
import {PLAY_ORDERS,validPlayOrder} from './play-order.js';
import {XP,XP_MULT,levelOf,holeXp,holeXpParts,shotXpParts,sumParts,onTheNumber,roundXp,withMult,award,takeBack,hasOnNumber,dailyXp,rangeXp,challengePay,CHALLENGE_PAY} from './progression.js';
import {loadProfiles,storeProfiles,addProfile,renameProfile,setMainProfile,deleteProfile,removeRound,findProfile,exportProfiles,importProfiles,profileByName,mainProfile,tallyShot,tallyMulligan,syncHole,profileSummary,sameGolfer,COUNTERS,BESTS,SCORE_TYPES,roundTotals,qualifies,MAX_PLAYER_NAME,setProfileBag,adoptDistances,setProfileMeter,meterDifficulty,setProfilePlay,setProfileWorn,playingIndex,gainedSummary} from './profile.js';
import {rewardsOf,reward,unlocksBetween,wornItem,TRACERS,KIND_NAMES,WEARABLE,ACHIEVEMENT_TITLES,FRAMES,badgeName,highestBadge,meterSkin,METER_SKINS,flourishFor,goldFlourishes,SECRET_FLOURISHES} from './rewards.js';
import {playFlourish} from './flourishes.js';
import {CHALLENGES,GROUPS,MEDALS,challenge as challengeDef,challengesIn,recordChallenge,recordScore,scoreText as challengeScoreText,targetText,medalTargets,medalsFromRecords,challengeCourseSettings,CHALLENGE_COURSE_NAME,MEDAL_TOTAL,isVersus,medalOf,challengeGroup,CHALLENGE_RULE_ROWS} from './challenges.js';
import {newPlay,turn,playBall,results,ballFacts,progressText} from './challenge-play.js';
import {holeAdapter,planChallenge,playContext} from './challenge-spots.js';
import {goalStatus} from './round-goals.js';
import {skins,decidedHoles,skinsWinner,holeSkinLine,skinsStatus,skinsText} from './skins.js';
import {isoWeek,weekIndex,weekKey,weeklySettings,weeklyBiome,recordWeekly,bestEverWeekly,weeklyScore,weeklyMark,weeklyMarkWords,weeklyMarkWord,weekStrength,weekWindDirection,WEEKLY_XP,weeklyChallenge,challengeWeekKey,recordChallengeWeek,WEEKLY_CHALLENGE_XP} from './weekly.js';
import {ACHIEVEMENTS,achievement,blankProgress,markOnce,sandSave,holeAchievements,roundAchievements,countedAchievements,earn,progressOf} from './achievements.js';
import {ballPixels} from './ball-finishes.js';
import {customizeClubs,manualLaunch,CLUB_KINDS,MAX_BAG,MAX_CLUB_NAME,stockBag,bagClubs} from './clubs.js';
import {swingLaunch,shapedLaunch,monitorLie,strikeZone,fullCarry,previewTrack,previewFlight,puttRange,targetShare,longestReach,swingZoom,lieFactor,LIE_SPIN,LIE_NAMES,DIFFICULTIES,difficultyOf,DEFAULT_SHAPE,CURVES,HEIGHTS,SPIN_STEPS,shortGame,heightName,curveName,spinName,OVERSWING,carryShare,clampDot,dotSpin,SPIN_DOT} from './swing-meter.js';
import {startStroke,strokeMove,strokeEffect,strokeWords,leanFor,padSize,pullShare,strokeLayers,pulled,STROKE,heightOf,followShare,throughDone,endStroke,idealPush,tempoGauge,shapeNow,cellOf,shapeY} from './swing-stroke.js';
import {surfaceLabel,isGround,GROUNDS} from './grounds.js';
import {puttingConfig,scoreText,sumScores,GIMME,puttingFieldsFor,puttingName,awardWords} from './putting.js';
import {createLayout} from './layout.js';
import {loadPlaces,savePlaces,placeFrom,placeIn,clampBox} from './hud-places.js';
import {createPopups} from './popups.js';
import {suggestCourseName} from './course-names.js';
import {SHOT_FIELDS,FIELD_GROUPS,fieldById,shotGrid,loadShotData,saveShotData,standardFields,moveField,liveRecord,COLUMN_CHOICES,maxFields,DEFAULT_COLUMNS} from './shot-data.js';
import {projectorFov,standForFov,aspectName} from './projector.js';
import {loadCamera,saveCamera,cameraRig,DEFAULT_CAMERA} from './camera-prefs.js';
import {effectiveTextSize,applyTextSize,maxTextSize,uiZoom,TEXT_SIZE} from './ui-scale.js';
import {ROUND_KEYS,toolsFor,helpKeys,swingStrip,COACH_STEPS} from './keys.js';
import {holeSlab,conditions,cameraName,leaveText,clubPanel,golferCards,keyHints,hudScale,compactScale,sheetScale,parScore,standings,xpThisRound,handicapLine,roundResult,treeWayText} from './round-hud.js';
import {flightOnHole,treeInFlight,treeWayShown} from './flight-trees.js';
import {leavesFor} from './leaves.js';
import {crestSvg} from './crest.js';
import {screenPalette,paletteVars} from './ui-palette.js';
import {shotDisplay,cardPhase,cardTab,loadChoice,saveChoice,CHOICES,CHOICE_NAMES,CARD_MAIN,CARD_ROW,CARD_FADE_MS} from './shot-display.js';
import {celebrationFor,paperMark,turnAfter,bannerLength} from './celebration.js';
import {buildLobby,buildRangeSetup,nameSize} from './ui-lobby.js';
import {buildMonitorSetup} from './ui-monitor-setup.js';
import {TIPS} from './tips.js';
import {rememberPlay,lastPlay,againLine} from './last-play.js';
import {buildProfileHub,overviewTiles} from './ui-profile-hub.js';
import {SETTINGS_TABS,WINDOW_SETTINGS,windowTab,toolsKeyStep,buildSettings} from './ui-settings.js';
import {buildChallenges,buildLibrary,buildHelp} from './ui-menu-screens.js';
import {pictureQueue} from './course-picture.js';
import {createPictureLoop} from './picture-loop.js';
import {LANDSCAPE_SHOTS,EVERY_LANDSCAPE} from './landscape-shots.js';
import {createPictureStore} from './course-pictures.js';
import {courseFile,readCourseFile,fileName as courseFileName,pictureViews,pictureOk,PICTURE} from './course-file.js';
import {createBuiltStore,hashOf} from './built-store.js';
import {worldFromDoc,builtExtent} from './built-world.js';
import {bakeBuiltFieldPooled} from './bake-pool.js';
import {isBuiltFile} from './course-doc.js';
import {dropdown,dropdownEverywhere} from './ui-dropdown.js';
import './ui-dropdown.css';
import {makeWindow} from './ui-windows.js';
import {createColourLab} from './ui-colour-lab.js';
import './ui-colour-lab.css';
import {settingsChanges,studioHud,paintStudioHud,buildStudioSheet} from './ui-studio.js';
import {openLayoutDrawing,drawingThumb} from './layout-draw-ui.js';
import {followSummary} from './layout-drawing.js';
import {nextFocus,dirOfKey,dirOfPad} from './ui-focus.js';
import {framedForBall,shotBearing} from './camera.js';
import {buildLabel,buildStamp,deviceFacts,webglFacts,frameMeter,errorLog,diagnosticReport} from './diagnostic.js';
import {runBench,readingOf} from './device-bench.js';
import {secondRecorder,runWatch,BEFORE_SECONDS} from './device-watch.js';
import {gridShot,recordShot,takeBackShot,normaliseShots,shotFrom,rulesOf,describeRules,rulesDiff,makeRivalCode,isRivalCode,saveRival,listRivals,findRival,rivalProblem,compareCards,compareText,holesText} from './rival.js';
import {weatherChoice,roundRains,forecastOf} from './weather.js';
import {forecastWords} from './forecast.js';
import {wetTurf,holeWetness} from './wet-play.js';
import {createMarks,scarOf,pitchOf,pitchesOf,shotKey as markShotKey,seededRandom} from './shot-marks.js';
import {roundWeatherSeed,weatherOn,strokeKey,resumedSettings,strokeWind,messageKey,roundWind,keptWind,windOf,RANGE_WIND,roundAir,fixedAirLine,airWords,WEATHER_NAMES,roundForecast,holeSky} from './stroke-wind.js';
import {relativeToPar,parText,parSide,parTint,holeScoreName,holeOutLabel} from './scoring.js';
import {endlessHole,newRunSeed,endlessSettings,landscapeSeed} from './endless.js';
import {shotProfile,drawSideView,drawPlanView} from './shot-views.js';
import {ROLL_HOP,createRollHop,seedFor} from './roll-hop.js';
import {dispersionByClub,clubColour,MIN_GROUP} from './dispersion.js';
import {playerColour,playerTracer,PLAYER_INK} from './player-colours.js';
import {shotPlan,solveLaunch,outcome,greenSlope,envelope as labEnvelope,dropPlan,dropOutcome,jitterStream,groupStats} from './lab.js';
import {greenDistance,pinDayOf,pinBandFor,random} from './course.js';
import {RANGE_SETTINGS,GREEN_RANGE,DEFAULT_GREEN_YARDS,rangeGreenYards,moveRangeGreen,offlineOf,rangeTargets,SHOT_LINE_MAX,loadShotLines,saveShotLines,centreSetup,shortSetup,shapes,loadRangeSetup,saveRangeSetup,SLOPES,SLOPE_NAMES,TILT,CONTOUR,greenById,activeGreen,setActiveGreen,nearestGreen,moveCup,chipSpot,puttSpot,CHIP_YARDS,PUTT_FEET} from './range.js';
import {sessionCsv,sessionReport,clubTable} from './range-report.js';
import {buildRangeControls,sessionRows,updateRangeSession} from './ui-range-controls.js';
import {simulateShot,parseLaunchMessage,MPH,YARD,clamp,rollPreview,R as BALL_R,outOfBounds,warmLeaves} from './physics.js';
import {reliefGround as sharedReliefGround} from './relief-ground.js';
import {computerGolfer,golferBag} from './ai/golfer.js';
import {skillFor} from './ai/skill.js';
import {strokesFor} from './ai/strokes.js';
import {shotKey,shouldPickUp,pickUpSpot} from './ai/play.js';
import {isComputer,computerSeat,showShot,PRESHOT_MS,reaction,DEFAULT_WATCH,WATCH,LEVELS,levelName} from './ai/seat.js';
import {roundStrokes,netCard} from './net.js';
import {form as adaptForm,adaptHandicap} from './ai/adapt.js';
import {rateCourseSteps} from './ai/rating.js';
import {YOU,myGroup,golferOf,holeModel,setNetStrokes,drawField,recordCard,makeCut,playoffFor,drawPlayoff,finish as finishEvent} from './tournament.js';
import {newTour,quickSeason,shippedSeason,startEvent,endEvent,nextSeason,readTour,cleanEventDef,eventCourse,seasonOver,standings as tourStandings,tourRecord} from './tour.js';
import {eventRewards,roundRewards,seasonRewards} from './tour-rewards.js';
import {suggestSteps} from './caddie.js';
import {holeGained,addGained,gainedText,PARTS as GAINED_PARTS,PART_NAMES as GAINED_NAMES} from './strokes-gained.js';
import {loadTours,activeTour,putTour,removeTour,ratingKey,storedRating,storeRating} from './tour-store.js';
import {tickerText,hubHtml,startHtml,editorHtml,eventCourseKey} from './ui-tour.js';
import {writeTourFile,readTourFile,FILE_EXT as TOUR_FILE_EXT} from './tour-file.js';
import {pointsTotal} from './stableford.js';
import {reliefOptions,crossingPoint,OB_RULES,pathRelief,OBSTRUCTIONS} from './relief.js';
import {SCHEMA_VERSION,GENERATOR_VERSION,SETTINGS,FIELD,CATEGORIES,bound,validateSettings,migrateSettings,generationKeys,playScope,generatorFor} from './settings-schema.js';
import {listCourses,findCourse,saveCourse,deleteCourse,renameCourse,exportCourse,importCourse,courseSettings,MAX_NAME} from './course-library.js';
import {loadGraphics,saveGraphics,needsRebuild,greenCues,QUALITY,QUALITY_LABELS,FRAME_CAPS,READINGS,READING_LABELS,readingCues,isSoftwareRenderer,hasSavedGraphics,isPhoneDevice,PHONE,PHONE_FRAME_CAP} from './graphics.js';
import {createAutoResolution} from './auto-resolution.js';
import {createGameAudio,canopyContacts,nearestWater} from './audio.js';
import {surpriseSettings,BIOME_KEYS,STEADY_WIND,WIND_LEVELS,DEFAULT_WIND_LEVEL,windLevel} from './settings-schema.js';
import {newRoomCode,readRoomCode,showRoomCode} from './online/room-code.js';
import {createLink} from './online/link.js';
import {RELAY} from './online/relay-address.js';
import {HostSession,GuestSession,Follower,memberId} from './online/session.js';
import {shotProblem,reliefProblem,pickProblem,pickerSeat,playsHere,seatsAtNextTee,canSeat} from './online/referee.js';
import {onlineSheet} from './ui-online.js';
const $=id=>document.getElementById(id),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=()=>createIcons({icons});
// BUILT COURSES (Fairway Course Builder; docs/COURSE_BUILDER.md): their files
// kept in IndexedDB by hash, parsed when a round on one is about to start.
const builtStore=createBuiltStore();
// A world for these settings: a built course from its file (already loaded by
// prepareWorld), else grown from its seed.
function worldNow(s){
 if(!s.built)return generateWorld(s);
 const doc=builtStore.now(s.built);
 if(!doc)throw Error('This built course is not loaded. Open it again from Saved courses.');
 return worldFromDoc(doc,s);
}
let tour=null;
let lastShot=null,priorShot=null,aimRange=null,aimPoint=null,lastMapFrame=0;
// Which numbers the card shows, and in how many columns. A display
// preference, so it lives beside graphics rather than in the course settings:
// it belongs to the screen, not to the round, and travels with neither a
// saved course nor a saved round.
// The tiles in force (the hand set, or the monitor set while armed), and which
// set the Shot data panel is editing -- null follows the one in force.
let shotPrefs=loadShotData(),shotDataEditing=null;
// Whether the ball is ON the green, kept from `updateHUD` so the render loop
// does not re-derive a surface sixty times a second.
let ballOnGreen=false;
// THE MAP FRAMES THE GREEN WHENEVER THE BALL IS ON IT. Asked as a question
// rather than read from `ballOnGreen`, because `updateExplorer` runs BEFORE
// `updateHUD` when a shot finishes: a cached answer titles the map one pass
// late, so the heading and the picture disagree for a frame. A surface lookup
// is cheap; being right is not optional.
const onGreen=()=>{
 try{return appMode==='play'&&course.surface(round.position.x,round.position.z)==='green';}
 catch{return false;}
};
// Every tracer played on this hole, and whether the hole-summary orbit is up.
let holeTrails=[],holeSummary=0,summaryCamera=null;
// THE ROUND'S SHOTS, for a friend's challenge (rival.js): every ball struck on
// a course, as numbers that fly again exactly. Kept beside the round -- not in
// it, or each of the thirty mulligan snapshots would carry a copy -- and tied
// to it by its uid, so a log from another round is never sent under this one.
let shotLog={uid:'',list:[]};
const roundShots=()=>shotLog.uid===round.uid?shotLog.list:[];
// THE MARKS THAT STAY FOR THE HOLE (piece 5, part 2b; shot-marks.js): a
// divot's scar and pitch marks, held for the group's hole -- a change of
// round or hole in loadCourse drops them (never view.setHole: a replay of an
// earlier hole sets that hole and must neither wipe these nor lay there).
// Laid as the shot plays (takeShot's strike, showFlightMoments' walk) and
// again from the result at its finish (idempotent ids). Never saved, never
// sent online, none on the range; a replay lays none.
const shotMarks=createMarks();let labMarkN=0;
const marksHole=()=>`${round.uid}:${round.hole}`;
const drawMarks=()=>view?.setMarks?.(appMode==='play'&&!rangeMode&&shotMarks.current()===marksHole()?shotMarks.list():[],worldHole(round.hole));
const marksShot=r=>markShotKey({hole:`${round.uid}:${r?.hole??round.hole}`,seat:r?.key?.seat??round.active,stroke:r?.key?.stroke??round.stroke,who:r?.player??''});
// None in a challenge either: its balls are played without the round's
// strokes moving, so they would share one key.
function addMark(m){if(m&&!rangeMode&&!challenge&&shotMarks.add(m))drawMarks();}
// Every pitch mark a flight leaves, from its contacts (soundsOf's list, the
// walk's own indexes), for a flight the walk did not finish.
function layShotMarks(f){
 if(!f||f.replay||rangeMode||!f.record?.key)return;
 const shot=marksShot(f.record),hole=`${round.uid}:${f.record.hole}`;
 for(const m of pitchesOf(soundsOf(f.result,view.course),{hole,shot,pin:course.pin,putt:!!f.record.putting}))addMark(m);
}
// The version a challenge is made and played on (vite.config.js): package.json's
// version and the build's commit. The commit is what tells two releases apart
// for certain -- package.json's version has not been bumped at every release --
// and every copy of one release download shares it. A build with no git (from
// a source archive) has the version alone.
const GAME_VERSION=(b=>b.version?(b.commit?`${b.version}+${b.commit}`:b.version):null)(buildStamp());
// A FRIEND'S CHALLENGE this round is played against, read once from the
// device's list and its shots flown again per hole as they are needed.
let rivalCache={id:'',rival:null,holes:new Map()};
function activeRival(){
 const id=round?.rival||'';
 if(rivalCache.id!==id)rivalCache={id,rival:id?findRival(id):null,holes:new Map()};
 return rivalCache.rival;
}
// How many tracers the player wants left on the field behind them.
let shotLinePref=loadShotLines();
// WHICH SHOT THE 2D VIEWS ARE SHOWING. Follows the last shot on its own, so the
// panel is live if you just leave it open, and is pinned to a row when one is
// chosen from the shot list. Cleared when a session starts.
let viewShot=null;
// Per-club dispersion for the map. Recomputed when a shot lands rather than
// per frame: the map redraws many times a second and this walks every shot of
// the session.
let dispersion=[];
let showDispersion=true;
// The legend says how many shots each circle is made of, because a circle drawn
// from three balls and one drawn from forty look identical and mean very
// different things.
function drawDispersionLegend(){
 const box=$('dispersionLegend');if(!box)return;
 if(!showDispersion){box.innerHTML='';return;}
 if(!dispersion.length){
  box.innerHTML=`<p class="note">A club draws once it has ${MIN_GROUP} shots. The ellipse covers every ball that club hit and lies along the way it actually misses, so it is only as wide as the variation you produced — the simulator adds no miss of its own, and a club fed identical numbers groups on a point.</p>`;
  return;
 }
 // Both axes, long first: a group 40 yards deep and 12 wide is a very different
 // club from one that is 20 by 20, and a single number cannot say which you have.
 box.innerHTML=dispersion.map(g=>`<div class="legend-row"><i style="background:${clubColour(g.club,.95)}"></i>`
  +`<b>${escape(g.club)}</b><span>${g.n} shots · ${(g.long*2/YARD).toFixed(0)} × ${(g.wide*2/YARD).toFixed(0)} yd</span></div>`).join('');
}
function refreshDispersion(){
 dispersion=(rangeMode&&showDispersion)
  ?dispersionByClub(rangeShots,{origin:course?.tees?.white??course?.tee})
  :[];
 if($('map'))$('map').mapDispersion=dispersion;
}
// On a practice ground `holeTrails` is CAPPED, so it stops being a count of the
// session and this takes that job over. The card reads it, and getting this
// wrong would have made the shot number stick at 51 forever.
let practiceShots=0;
const resetTrails=()=>{holeTrails=[];practiceShots=0;viewShot=null;};
// A trail carries WHO HIT IT. Recorded at the moment the ball settles, which is
// before `round.takeShot` advances the turn, so `round.active` is still the
// golfer who struck it rather than whoever is up next.
function pushTrail(points,player=round.active,putt=false){
 holeTrails.push({points,player,colour:playerTracer(player),style:seatLooks(player).tracer,putt});practiceShots++;
 if(rangeMode&&holeTrails.length>SHOT_LINE_MAX)holeTrails.splice(0,holeTrails.length-SHOT_LINE_MAX);
}
// The tail the setting asks for. Zero is a real answer -- a clear field -- and
// `setShotHistory` hides every line before it draws, so passing [] clears them.
// A putt's line is not left on the field while the hole is played (the owner,
// 16 November 2026: "During putting don't show the tracer"); the hole's
// summary, once it is holed, draws every line, putts too.
const visibleTrails=()=>[...rivalTrails(),...(shotLinePref?holeTrails.filter(t=>!t.putt).slice(-shotLinePref):[])];
// A FRIEND'S SHOTS ON THIS HOLE (rival.js), flown again here exactly as they
// were flown there: the same version of Fairway, the same course, their turf,
// their flagstick and floodlights. Drawn as a white dashed line under the
// player's own, whatever the shot-lines setting, because racing them is the
// point of the round. A shot that comes out differently here (a lip, a
// branch) still ends where their ball stopped.
const RIVAL_LINE={colours:['#ffffff'],dash:[1.2,1.2]};
function rivalTrails(){
 const rival=activeRival();
 if(!rival||!course||rangeMode||round.endless||!rival.shots[round.hole])return [];
 const h=round.hole;
 if(!rivalCache.holes.has(h)){
  // The challenger's weather (`rival.rules.weather`), from the challenger's
  // own weather seed (their round's id, `rules.weatherRound`): each shot is
  // flown in its own stroke's wind (piece 2, step C5c; the code's `strokes`,
  // the challenger's seat `rules.weatherSeat`) on the ground that weather wet
  // (step C4). A steady code has neither, and every shot flies in the course's
  // wind as it always did (`windFor` hands back `settings`).
  // `?? 'steady'`: a steady code carries no weather, and an undefined one
  // would fall to this round's own in `holeTurf`'s and `windFor`'s defaults.
  const rw=rival.rules.weather??'steady',seed=roundWeatherSeed({weather:rw,courseSeed:settings.seed,roundId:rival.rules.weatherRound||''}),
   seat=Number.isInteger(rival.rules.weatherSeat)?rival.rules.weatherSeat:0,
   turf=holeTurf({turf:{...settings.turf,...rival.rules.turf},weather:rw,key:{hole:h},seed});
  rivalCache.holes.set(h,rival.shots[h].map((s,i)=>{
   const f=shotFrom(s),wind=windAt({hole:h,seat,stroke:rival.strokes?.[h]?.[i]??i+1},{weather:rw,seed});
   let points=[];
   // Leaves as flyShot had them: a friend's challenge is a round's card (never
   // the range or a practice challenge), and its flagstick flag is exactly
   // "not a putt" (`pinOut`), so nothing new travels in the code.
   try{const r=simulateShot(f.shot,course,{wind,altitude:course.bio.altitude,temperature:course.bio.temperature,turf,poles:f.poles?view.poles:null,flagsticks:{current:f.flagstick},leaves:leavesFor({putt:!f.flagstick})});
    points=r.points.map(p=>({x:p.x,y:p.y,z:p.z}));
    if(Math.hypot(r.end.x-f.end.x,r.end.z-f.end.z)>.05)points.push({x:f.end.x,y:course.height(f.end.x,f.end.z),z:f.end.z});}catch{}
   return {points,shape:RIVAL_LINE};
  }));
 }
 return rivalCache.holes.get(h);
}
// THE FIVE NUMBERS A LAUNCH MONITOR SENDS, and the only five this simulator
// needs: ball speed, launch angle, launch direction, spin rate, spin axis.
// Everything else a Garmin R50 reports is about the CLUB, and the club never
// enters this model -- the ball's own numbers decide the shot.
//
// Null means "whatever the preset asks for". Firing a preset fills all five in,
// so the panel always shows the shot that is on screen, and `take shot` fires
// exactly what is displayed.
let labLaunch={speed:null,vla:null,hla:null,spin:null,axis:null};
// What is currently typed in the shot box. Held here rather than read off the
// element, because the lab bar redraws on every firmness or green-speed change
// and would otherwise wipe what you were half way through pasting.
let labShotText='';
const labShotLine=l=>l.speed===null?'':`${l.speed}, ${l.vla}, ${l.hla}, ${l.spin}, ${l.axis}`;
let advanceTimer=null,advanceCountdown=null,completionTimer=null;
let clubs=customizeClubs(),layout=null,popups=null,dropState=null,staleGenerator=false,puttPreview=null;
// menu -> the entry point; studio -> shaping a landscape, no round on show;
// play -> the golf. Generation controls exist only in studio, course selection
// only in play, so neither mode can quietly change the other's state.
// THE ERROR LOG IS INSTALLED BEFORE ANYTHING ELSE CAN THROW.
//
// It exists so a tester's report can carry what went wrong, and a tester will
// never open a console to find out. Installed at module scope rather than in
// boot(): the interesting failures are the ones during start-up, and a hook
// installed after boot misses precisely those.
//
// It wraps console.error and always calls through to it. A logger that
// swallowed what it logged would make this harder to debug, not easier.
// THE HOME-SCREEN MANIFEST, LINKED ONLY WHEN THE GAME IS SERVED FROM A WEB ADDRESS.
//
// Hosted -- on Netlify, say -- the manifest is what lets a phone add the game to
// its home screen with an icon and open it like an app. But a <link
// rel="manifest"> is FETCHED as the page loads, and the portable file opened
// from disk has no manifest beside it: that fetch fails with an error in the
// console, and the portable file promises it makes no requests at all. So it is
// linked here, at run time, and only over http or https. The path is relative,
// so it resolves wherever the game is hosted -- a site's root or a sub-folder.
if(/^https?:$/.test(location.protocol)){
 const link=document.createElement('link');
 link.rel='manifest';link.href='manifest.webmanifest';
 // WITH THE VISITOR'S LOGIN. A manifest is fetched without credentials unless
 // the link asks otherwise, so on a password-protected host -- the owner's
 // Netlify site is private -- it came back 401 even though the page itself had
 // loaded. The manifest's icons are inside it as data URLs, so this is the one
 // extra request the hosted game makes, and it now carries the login.
 link.crossOrigin='use-credentials';
 document.head.append(link);
}
const diagnosticErrors=errorLog();
diagnosticErrors.install();
// Fed from the frame loop below. A fixed ring, so it costs nothing and cannot
// grow, and it measures the frames that were actually DELIVERED -- sampled
// past the frame cap, so a capped run reports the rate it is capped to rather
// than the rate the display offered.
const diagnosticFrames=frameMeter();
// PLAY, A LINE A SECOND (device-watch.js `secondRecorder`): always on, read
// only by Watch this device. No read back and nothing that slows a frame.
const playRecorder=secondRecorder();
let watchPhase=null,watchProbe=null,lastWatch=null,recHole=null,recPrograms=null,recCamFlight=false;
addEventListener('pointerdown',()=>playRecorder.event('touch'),{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)playRecorder.event('page hidden');});
// WHICH PROGRAMS WERE BUILT, by what draws with them: a program's own name is
// its material's type, so nearly every one read "MeshToonMaterial". Only when
// the count has grown, which in play is rare: the scene is walked for the
// meshes whose material's current program is new, and named by the mesh (or
// its model and part), else its parent's name. Every program seen is kept.
const seenPrograms=new WeakSet();
function programsBuilt(){
 const r=view?.renderer,fresh=new Set();
 for(const p of r?.info?.programs??[])if(!seenPrograms.has(p)){seenPrograms.add(p);fresh.add(p);}
 if(!fresh.size)return 'a program';
 const names=new Set();
 view.scene?.traverse(o=>{
  if(!o.material)return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!fresh.has(r.properties.get(m).currentProgram))continue;
   names.add(o.userData?.model?`${o.userData.model} ${o.userData.role??''}`.trim():o.name||o.parent?.name||m.type);
  }
 });
 return names.size?[...names].slice(0,3).join(' / '):`${fresh.size} program${fresh.size>1?'s':''} (${[...fresh].map(p=>p.name).join(', ')})`;
}
// WHAT THE LAST FRAME DID BESIDES DRAWING (renderer.js `takeFrameWork`), in
// words, for the recorder to keep beside the second's slowest gap: the
// ground's pictures repainted, the trees re-sorted, ground squares and grass
// tiles made for the first time, and how long the draw call itself took.
let lastRenderMs=0,lastFrameTris=0;
function frameCause(){
 const w=view?.takeFrameWork?.();if(!w)return null;
 const out=[];
 if(w.paints.length)out.push(`painted ${w.paints.join(', ')} (${Math.round(w.paintMs)} ms)`);
 if(w.rebuilds)out.push(`trees re-sorted (${Math.round(w.cullMs)} ms)`);
 if(w.squares)out.push(`${w.squares} ground square${w.squares>1?'s':''} made`);
 if(w.pieces)out.push(`${w.pieces} first painted`);
 if(w.tiles)out.push(`${w.tiles} grass tile${w.tiles>1?'s':''} made`);
 // (The draw call's own script is 4 to 6 ms on the iPhone; only a long one is news.)
 if(lastRenderMs>=12)out.push(`draw call ${Math.round(lastRenderMs)} ms, of it the main draw ${Math.round(w.mainMs)} ms`);
 return out.join(', ')||null;
}
// What the recorder notes each frame besides the frame itself: a new hole, a
// program built (a new material, or a define changed), a camera flight begun.
function recordFrame(now){
 playRecorder.frame(now,{view:view?.config?.mode??null,phase:watchPhase,cause:frameCause(),tris:lastFrameTris});
 const h=round?.hole;if(h!==recHole){if(recHole!=null)playRecorder.event('new hole');recHole=h;}
 const pr=view?.renderer?.info?.programs?.length;if(pr!==recPrograms){if(recPrograms==null)for(const p of view?.renderer?.info?.programs??[])seenPrograms.add(p);else if(pr>recPrograms)playRecorder.event(`built ${programsBuilt()}`);recPrograms=pr;}
 const cf=!!view?.camFlight;if(cf&&!recCamFlight)playRecorder.event('camera flight');recCamFlight=cf;
}
let appMode='menu',studioDirty=false,studioBiome=null,graphics=loadGraphics();
// A PHONE STARTS ON THE PHONE TIER, every time the game opens (graphics.js
// `isPhoneDevice`; branch phone-performance): whatever was saved, with
// automatic resolution off -- the owner found it "a blurry mess" -- and the
// frame rate capped at PHONE_FRAME_CAP: the iPhone's graphics chip runs at
// full speed only for a short burst and then at about two fifths of it
// (RESEARCH, *The first watch, on the iPhone*), so frames spaced evenly at a
// rate it can hold beat a rate it reaches for a minute (the owner, 15
// November 2026: phones only). The picker and the cap still offer the
// others for the session, for comparing with Measure this device.
const phoneDevice=isPhoneDevice(globalThis.navigator);
if(phoneDevice)graphics={...graphics,quality:PHONE,autoResolution:false,frameCap:PHONE_FRAME_CAP};
// TEXT SIZE (ui-scale.js). Applied before anything is laid out, again whenever the
// setting or the bay changes, and on a resize: automatic in a bay depends on how
// many CSS pixels wide the browser is.
function currentTextSize(){return effectiveTextSize(graphics.textSize,view?.config??loadCamera(),innerWidth,innerHeight);}
// The view is resized too: two text sizes can leave the play area the same size
// in its own pixels (2560 at 200% and 1920 at 150% are both 1280 wide), so its
// resize watcher never fires, and the pixel ratio -- which carries the zoom --
// would keep the old one.
function applyUiScale(){applyTextSize(currentTextSize());applyHudScale();view?.resize?.();textSizeNote();}
function textSizeNote(){
 const n=document.getElementById('gfxTextNote');if(!n)return;
 const cam=view?.config??loadCamera(),now=currentTextSize();
 const max=maxTextSize(innerWidth,innerHeight),capped=graphics.textSize!=='auto'&&graphics.textSize>max;
 n.textContent=(graphics.textSize!=='auto'?`Set by hand at ${now}%.`
  :cam.sim?`Automatic: sized for your bay -- ${now}%, so text looks at least as large from where you stand as it does on a laptop.`
  :'Automatic: 100% at a desk. In simulator bay mode it is sized from your screen and how far back you stand.')
  +(capped?` This screen holds up to ${max}%, so that is what is drawn.`:'');
}
// THE COURSE THE PLAYER WAS ON BEFORE THEY STEPPED INTO THE LAB OR THE RANGE.
//
// Both of those REPLACE `settings` wholesale rather than editing it, because
// both are a different world -- one hand-built hole, fixed seed, no elevation.
// That left two marks on the way out. The seed, biome, style and bag all reverted
// to defaults, and `range: true` survived the trip, so the next thing to read
// `settings` built a driving range: course studio generated one every time.
let savedCourse=null;
const rememberCourse=()=>{if(!settings.range)savedCourse={...settings};};
// The range and the lab force hole-out putting on their throwaway round, which
// used to be the ONLY copy of the setting: visiting the range silently reset a
// player's Dartboard or Decimal choice, and starting a round from inside the
// range carried hole-out into it. The player's own choice waits here instead.
let savedPutting=null;
const rememberPutting=()=>{if(!rangeMode)savedPutting=round.putting;};
const playerPutting=()=>savedPutting||round.putting;
// Hands the choice back and forgets it -- called once on the way out of practice.
const restorePutting=()=>{const p=playerPutting();savedPutting=null;return p;};
const PUTTING_MODES=`<option value="holeout">Hole out · make every putt</option><option value="dartboard">Dartboard · 1, 2 or 3 putts</option><option value="decimal">Decimal · distance-based putts</option><option value="gimme">Gimme circle · inside it is one putt</option>`;
// What each putting mode means is not explained on screen: the option's own
// words say it (the owner, 18 October 2026: "the putting description is not
// needed anywhere").
// Distance fields for either surface. `id` prefixes them so the round panel and
// the putting panel can both be in the DOM without colliding.
// The gimme circle is set in feet, the unit a gimme is spoken of in; the three
// rings stay in yards. Each group is a div because `.drawer label.field` sets a
// display that would beat the `hidden` attribute on the label itself.
const puttingFields=(id,p)=>`<div id="${id}-rings">${['one','two','three'].map((key,i)=>`<label class="field">${i+1}-putt distance (yd)<input id="${id}-${key}" type="number" min=".1" max="100" step=".1" value="${p[key]}"></label>`).join('')}</div><div id="${id}-gimmeField"><label class="field">Gimme circle (ft)<input id="${id}-gimme" type="number" min="${GIMME.min}" max="${GIMME.max}" step="${GIMME.step}" value="${p.gimme}"></label></div>`;
// Shows the fields the chosen mode uses: rings, the gimme circle, or neither.
const showPuttingFields=(id,mode)=>{const f=puttingFieldsFor(mode);$(id+'-distances').hidden=!f.rings&&!f.gimme;$(id+'-rings').hidden=!f.rings;$(id+'-gimmeField').hidden=!f.gimme;};
const readPutting=id=>puttingConfig({mode:$(id+'Mode').value,...Object.fromEntries(['one','two','three','gimme'].map(k=>[k,Number($(id+'-'+k).value)]))});
// Writes to whichever copy is live: the player's held choice while they are in
// the range or the lab, the round itself otherwise.
const applyPutting=cfg=>{if(savedPutting)savedPutting=cfg;else{round.putting=cfg;round.gimme=0;view.setPutting(cfg);}};
const puttingGuard=()=>{if(flight||round.scrambleSelection||round.candidates.length)throw Error('Finish this shot or team selection before changing putting.');};
// Strip the range marks off a settings object. Belt and braces for the stored
// copy: a save written before this fix still carries them.
// A default landscape that keeps what belongs to the PLAYER rather than to the
// world -- their style, their bag, their turf. Used when
// all we have is a range: spreading the range's own settings back over the
// defaults would carry its elevation 0 and its flat greens into a course.
const courseFallback=s=>({...DEFAULT_COURSE,
 style:s?.style??'cartoon',
 ...(s?.clubYardages?{clubYardages:s.clubYardages}:{}),
 ...(s?.turf?{turf:s.turf}:{}),
 ...(s?.weather!==undefined?{weather:s.weather}:{}),
 ...(s?.season!==undefined?{season:s.season}:{})});
const courseOnly=s=>{
 if(!s?.range)return s;
 const{range,...rest}=s;
 // Only the RANGE'S OWN marks are undone. A seed or hole count the player chose
 // is theirs -- blanket-resetting to DEFAULT_COURSE here would have thrown away
 // the studio settings they had just entered.
 return {...rest,
  seed:(rest.seed==='RANGE'||rest.seed==='LAB')?DEFAULT_COURSE.seed:rest.seed,
  holes:rest.holes===1?DEFAULT_COURSE.holes:rest.holes};
};
const restoreCourse=()=>{
 round.putting=restorePutting();
 // Out of the range, the green reading the range switched off comes back to
 // its default, unless the player has chosen their own (READING_DEFAULT).
 if(view&&!view.config.readingChosen){Object.assign(view.config,READING_DEFAULT);view.setGreenReading?.();}
 if(savedCourse){settings={...savedCourse};savedCourse=null;}
 else if(settings.range)settings=courseFallback(settings);
};
// While the menu is up the scene shows a one-hole showcase with the camera
// making a slow pass along it (piece 5, part 4: passBackdrop), rather than a
// real round the player has not asked for yet. Any saved round waits in
// pendingRound until they choose to continue it. `menuPass`: the pass's path
// and clock for the backdrop on show; `menuFadeShown`: #menuFade's opacity as
// last set; `labBackdrop`: the landscape and seed lab.menuBackdrop asked for.
let menuBackdrop=false,pendingRound=null,backdropRun=null,playerClock=null,menuPass=null,menuFadeShown=0,labBackdrop=null;
// THE GREEN COLOUR LAB (ui-colour-lab.js; the owner, 26 November 2026): made
// the first time Settings > Graphics opens it. It follows whatever course is
// drawn -- generated, built, the range -- and colours only its greens.
let colourLabUi=null;
const colourLab=()=>colourLabUi||(colourLabUi=createColourLab({
 biomes:Object.fromEntries(BIOME_KEYS.map(k=>[k,{name:BIOMES[k].name,green:BIOMES[k].green,fringe:BIOMES[k].fringe}])),
 keyNow:()=>world?.settings?.biome??null,paintNow:()=>view?.terrain?.material??null,
 apply:(surface,hex)=>view?.setTurfTint(surface,hex),
 lookAt:m=>{if(appMode!=='play'||!world?.holes?.[round.hole])return;placePose(m==='above'?{hole:round.hole,fromPin:40,height:30,pitch:-45}:{hole:round.hole,fromPin:18,height:1.6,pitch:-9});},
 tryLandscape:k=>startRoundOn({...DEFAULT_COURSE,biome:k,seed:'FAIRWAY',holes:9},undefined,undefined,{season:'summer'}),
 version:GAME_VERSION??''}));
// Every generation setting, at its schema default. This used to be a hand-written
// partial copy holding eleven of the thirty-eight, which was fine until something
// read it before a course had been loaded: Course studio renders each control
// straight from here, so the twenty-seven missing keys came out as `undefined`
// captions over sliders the browser had quietly parked at the midpoint of their
// range. The defaults live in the schema; there is no second copy of them now.
// THE PLAYERS' PROFILES, read before the first Round is made so that round
// starts with the main one. Null until the welcome has asked for a name.
let profiles=loadProfiles();
// Every new group starts with the main profile as player 1.
const useMainProfile=()=>{const m=mainProfile(profiles);if(m)Round.defaultPlayer={name:m.name,team:'A',hand:'RH',profile:m.id};};
useMainProfile();
// The round's out-of-bounds rule is a player preference: chosen once in Format &
// tees, it stays for every round until changed.
const RULES_KEY='fairway-rules-v1';
try{const r=JSON.parse(localStorage.getItem(RULES_KEY)||'null');if(OB_RULES[r?.outOfBounds])Round.defaultOutOfBounds=r.outOfBounds;if(typeof r?.monitorLie==='boolean')Round.defaultMonitorLie=r.monitorLie;if(validPlayOrder(r?.playOrder))Round.defaultPlayOrder=r.playOrder;}catch{}
// WHO PLAYS NEXT (play-order.js), as the Format & tees panel offers it.
const ORDER_LABELS={holeOut:'Hole out in turn · each golfer finishes the hole',farthest:'Rules of golf · honours, then farthest from the hole'};
const ORDER_NOTES={holeOut:'Each golfer (or team) plays the hole out before the next one tees off.',farthest:'The honour tees off first; after that the ball farthest from the hole is played next, as on a real course.',match:'The ball farthest from the hole is played first, whichever order of play is chosen.'};
// Both round rules a group sets and the next round starts with, written together
// so changing one never forgets the other.
// THE PLAYER'S COURSE CONDITIONS (turf.js: green speed, green firmness, fairway
// firmness), kept on this device like the house rules, because they are asked
// when a round is set up -- before that round's settings exist. `settings.turf`
// is the round's own copy: a resumed round keeps the conditions it was being
// played under, and a new one starts from these.
const CONDITIONS_KEY='fairway-conditions-v1';
let playerTurf=(()=>{try{return turfConfig(JSON.parse(localStorage.getItem(CONDITIONS_KEY)||'null')||{});}catch{return turfConfig();}})();
const conditionsNow=()=>{try{return turfConfig(settings.turf??playerTurf);}catch{return playerTurf;}};
const keepConditions=turf=>{playerTurf=settings.turf=turfConfig(turf);try{localStorage.setItem(CONDITIONS_KEY,JSON.stringify(playerTurf));}catch{}};
const saveRules=()=>{try{localStorage.setItem(RULES_KEY,JSON.stringify({outOfBounds:Round.defaultOutOfBounds,monitorLie:Round.defaultMonitorLie,playOrder:Round.defaultPlayOrder,shortTees:shortTeesPick,cpuWatch,caddie:caddieMode,wind:windPick,weather:weatherPick,season:seasonPick}));}catch{}};
// THE WEATHER GROUP'S TWO CHOICES (piece 2, step C6, build step 4): the
// wind's level (settings-schema.js WIND_LEVELS, Light at first) and the
// weather (weather.js: 'steady' Settled or 'changing' Changing), kept with
// the round rules for the next round, as the other rules are. The course of
// the week's own choice, `weekWeather` ('steady' or 'forecast', This week's),
// is not kept: the week's page opens on Settled each time (PLACED).
// THE SEASON is the third (schema 50; the owner, 5 December 2026: "Can we
// make season a weather setting when you are setting up the round?"):
// spring, summer or autumn, summer at first, kept with the rules too. Looks
// only: the ball plays the same. Every kind of round takes it -- a friend's
// challenge, the course of the week and a tour event included -- since it
// changes nothing a score depends on. Anything stored that is not one of the
// three (an old 'today' or 'winter') loads as summer (seasons.js roundSeason).
// Function-scoped `var`s: saveRules can be reached before this line runs.
var windPick=DEFAULT_WIND_LEVEL,weatherPick='steady',weekWeather='steady',seasonPick='summer';
// COMPUTER GOLFERS (the fairway-tour goal, src/ai/): how much of their play
// is shown (seat.js WATCH), the golfer behind each computer seat (one per
// round and seat, so its memory of a shot that went nowhere lasts the round),
// and the timer of the turn being played. Their word now and then is always
// on: its setting was removed at the owner's word (5 December 2026), and an
// old stored `cpuChat` is ignored.
let cpuWatch=DEFAULT_WATCH,cpuTimer=0,cpuTurnKey='';
// THE CADDIE (caddie.js): 'auto' -- on for a golfer on the swing pad, off for
// one on a launch monitor (PLACED: a monitor golfer has a real bag in hand) --
// 'on' or 'off'. Kept with the round rules.
let caddieMode='auto';
// THE PAR 3 TEES (short-tees.js; piece 6, part 3, step 5): the group's last choice, offered again
// when the next round is set up, kept with the round rules. Off at first. It is not the Round's
// default: a saved round keeps its own, and one from before them is off.
let shortTeesPick=false;
const cpuGolfers=new Map();
try{const r=JSON.parse(localStorage.getItem(RULES_KEY)||'null');if(typeof r?.shortTees==='boolean')shortTeesPick=r.shortTees;if(WATCH.some(([k])=>k===r?.cpuWatch))cpuWatch=r.cpuWatch;if(['auto','on','off'].includes(r?.caddie))caddieMode=r.caddie;if(WIND_LEVELS.some(l=>l.id===r?.wind))windPick=r.wind;if(['steady','changing'].includes(r?.weather))weatherPick=r.weather;seasonPick=roundSeason(r?.season);}catch{}
let settings={...DEFAULT_COURSE,style:'cartoon'},round=new Round(),course,world,worldKey='',view,aim=0,shotShape={...DEFAULT_SHAPE},swing=null,flight=null,latest=null,ws=null,monitorConnected=false,armed=false,armSwitch=false,monitorDevice=null,panel=null,toastTimer,keys=new Set(),gamepadLast=[],lastTick=performance.now();
// The 1.0 lobby's course colours, and launch monitor setup's redraw, while open.
// CARD PICTURES (the 1.0 polish; they were tiny turning 3D models, round 14):
// each card shows real pictures of its landscape, one after another
// (picture-loop.js, landscape-shots.js); a saved course's own picture, taken
// when it was saved (course-pictures.js), comes first. A card for every
// landscape (`biome:'*'`: Endless, Surprise me, a new course) runs through
// one of each. A landscape with no pictures in this build keeps the flat
// drawing from above (course-picture.js).
const pictureStore=createPictureStore(),coursePics=new Map();
const reduceMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const shotsFor=it=>{const b=it.settings?.biome;const shots=b==='*'?EVERY_LANDSCAPE:LANDSCAPE_SHOTS[b]||[];const own=it.id&&coursePics.get(it.id);return own?[own,...shots]:shots;};
const pictureLoop=createPictureLoop({pictures:shotsFor,still:reduceMotion});
// Each help page's keys (round 14, frame c-help); the essentials read their own list.
const HELP_KEYS={'The essentials':helpKeys(),'Explore the course':[['V','Free flight, and back'],['W A S D','Fly'],['R F','Up · down'],['Shift','Faster'],['Drag','Look round'],['M','The big map']],'Controller':[['Left stick','Aim · aim point'],['Right stick','Swing: pull down, push up'],['D-pad','Spin ball'],['X □','Spin ball to the middle'],['LB RB','Change club'],['Y △','Change camera'],['B ○','Skip · close']]};
const cardPictures=(items,w,h)=>{
 const shown=items.filter(it=>shotsFor(it).length);
 pictureLoop.queue(shown);
 pictureQueue(items.filter(it=>!shown.includes(it)&&it.settings?.biome!=='*'),w,h);
 // A saved course's own picture comes from storage, so it joins its card a
 // moment later; asked once per course.
 for(const it of items)if(it.id&&!coursePics.has(it.id)){coursePics.set(it.id,null);pictureStore.get(it.id).then(url=>{if(!url)return;coursePics.set(it.id,url);if(it.el?.isConnected)pictureLoop.queue([it]);});}
};
let challengeSheet=null,lobbySheet=null,lobbyCourse='',lobbyKeep=false,lobbyOpenStep=null;
// WHAT PLAY IS SET UP FOR (UI/UX pass V2): the game type chosen on its first
// step -- 'weekly', 'endless', 'saved', 'friend' or 'surprise' -- and, for
// Surprise me, the course already rolled, so Rules can show what you will play.
let lobbyGame='weekly',lobbySurprise=null;
let lobbyBiome=null,monitorSetup=null,profileHubTab='Overview',lobbyStep=0,endlessStep=0,weeklyStep=0,endlessLandscape='any',endlessGoal='',lobbySaved=false,studioSheet=null,studioChangeList=[];
// A TAP THAT NO FRAME SAW. Aim and power move while an arrow is held, read once
// per frame, so a key pressed and released between two frames used to do
// nothing at all -- at 60 fps a human tap spans several frames and always
// counted, but on a machine managing 20 a quick one could vanish, and Help
// promises the arrows "fine tune". Every key-down lands here as well as in
// `keys`, and the frame loop treats it as held for exactly one frame before
// clearing it. Holding is unchanged; only the lost tap is rescued.
const tapped=new Set();
// COPYING, WITH THE OLD WAY AS THE FALLBACK. `navigator.clipboard` needs a
// secure context AND the document to be focused, and it rejects rather than
// prompting when it is not -- which is every embedded preview, and any window
// that lost focus between the click and the promise. `execCommand('copy')` is
// deprecated and has neither requirement, so it is what catches those. The
// textarea is off-screen rather than hidden, because a `display:none` element
// cannot be selected and the copy silently does nothing.
async function copyText(text){
 try{await navigator.clipboard.writeText(text);return true;}catch{}
 try{
  const box=document.createElement('textarea');
  box.value=text;box.setAttribute('readonly','');
  box.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(box);box.select();
  const ok=document.execCommand('copy');
  box.remove();
  return ok;
 }catch{return false;}
}
// OVER AN OPEN SHEET (UI/UX pass, 21 October 2026): the sheets live outside #app,
// above it, so a toast in #world was drawn behind the blur of the sheet that
// caused it ("Diagnostic copied", "Course code copied"). It moves to the page
// while a sheet is open, and back after.
function toast(message){{const t=$('toast'),over=!$('drawer').hidden;const home=over?document.body:$('world');if(t.parentElement!==home)home.append(t);t.classList.toggle('over-sheet',over);}$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4200);}
// THE MENU BACKDROP IS NOT A ROUND AND MUST NEVER BE WRITTEN HERE. The showcase
// hole behind the menu builds a throwaway `Round` so the camera has something to
// circle, and something on the way into the menu called `save()` with it -- so
// after every visit to the menu the one slot held a fresh nine-hole round nobody
// had played, and the next launch offered Continue on it. It is also what
// resurrected a round the player had just discarded: the slot was cleared, the
// backdrop grew, and the backdrop wrote itself straight back into it.
// A FULL STORE SAYS SO (the 1.0 polish; TODO, *Saving: a full store says
// nothing*): the error was swallowed and Continue quietly stopped following the
// round. Now the player is told, once until a save works again.
let saveWarned=false;
// AN ONLINE ROUND IS NOT SAVED HERE (online play, PLACED): it cannot be
// carried on alone, and a round left mid-way is offered to the saved rounds
// as any other (guardRound). The host's save sends the round to its guests
// instead (`onlineSaved`).
function save(){if(menuBackdrop||challenge||challengeStarting)return;if(online?.phase==='playing'){onlineSaved();syncProfile();return;}try{localStorage.setItem('fairway-round-v1',JSON.stringify(saveRecord()));saveWarned=false;}catch{if(!saveWarned){saveWarned=true;toast('This browser has no room left to save the round. Delete saved rounds or courses to make room.');}}syncProfile();}
// WHICH PROFILE A GOLFER IS. By the id the group editor gave them; a golfer
// with none -- a save from before profiles -- by name, ignoring case. Null on
// the menu's showcase hole, which is nobody's round.
function profileOf(player){
 if(!profiles||!player||menuBackdrop)return null;
 return findProfile(profiles,player.profile)||profileByName(profiles,player.name);
}
// What a golfer's history needs to know about this round, or null when it is
// not one the history keeps: the range (and the lab, which runs on it) never is.
function profileMeta(seat){
 if(rangeMode||!course)return null;
 return {id:round.uid,me:seat,mode:round.mode,players:round.players.length,tee:round.tee,holes:round.endless?null:round.holes,endless:round.endless,finished:round.finished,
  // A round from the par 3 tees (short-tees.js): kept in the history, not counted in the
  // handicap index (profile.js `qualifies`).
  ...(shortOn(course,round)?{short:true}:{}),
  // The recipe for "Replay this course": generation settings for a course,
  // the run's seed for an endless one, whose holes are grown from it.
  course:{name:playingCourseName(),settings:round.endless?null:courseSettings(settings),seed:round.endless?round.seed:settings.seed,biome:settings.biome,generator:round.endless?GENERATOR_VERSION:generatorFor(settings),schema:SCHEMA_VERSION}};
}
// THE PAR 3 TEES (short-tees.js; piece 6, part 3, step 5): a hole's par and tees IN THIS ROUND,
// read through one place. With the round's par 3 tees on, every hole is a par 3 played from its
// par 3 place by every golfer; off (and on a hole with no place: a built course, the range), the
// hole is itself. Every read of a hole's par or tees for play goes through these two.
const holePar=h=>parOf(h,round);
const playTees=h=>teesOf(h,round);
const holeFacts=()=>({index:round.hole,par:holePar(course),yards:Math.round(playTees(course)?.[round.tee]?.yards||0)});
// STROKES GAINED ON THIS HOLE for a seat (strokes-gained.js), from the shot
// log the friend's challenge keeps: each shot from where it was struck to
// where the next was (a drop in between is a penalty stroke), the last holed.
// Only a hole played out with every shot logged; null otherwise.
function holeGainedFor(seat){
 if(shotLog.uid!==round.uid||!course)return null;
 const mine=shotLog.list.filter(f=>f.hole===round.hole&&f.seat===seat);if(!mine.length)return null;
 const at=(x,z)=>({surface:course.surface(x,z),metres:Math.hypot(course.pin.x-x,course.pin.z-z)});
 const shots=mine.map((f,i)=>{const fx=f.s[1]/1000,fz=f.s[2]/1000,ex=f.s[9]/1000,ez=f.s[10]/1000,next=mine[i+1];
  const holed=!next&&Math.hypot(course.pin.x-ex,course.pin.z-ez)<.2;
  const dropped=next&&Math.hypot(next.s[1]/1000-ex,next.s[2]/1000-ez)>.5;
  const to=holed?null:next?at(next.s[1]/1000,next.s[2]/1000):at(ex,ez);
  return {from:at(fx,fz),to,penalty:dropped?1:0};});
 return holeGained(shots,holePar(course));
}
// THE CARD, COPIED INTO EVERY GOLFER'S HISTORY. save() runs whenever the round
// changes -- a shot, a scramble choice, a mulligan, a golfer joining -- so a
// history can never disagree with the scorecard. It also runs for things that
// change nothing here, like a green-reading toggle, so the store is only written
// when some golfer's record for this hole actually moved.
let profileSynced='';
function syncProfile(){
 if(!profiles||rangeMode||!course||menuBackdrop||challenge||challengeStarting)return;
 const rows=round.players.map((p,seat)=>({prof:profileOf(p),seat,score:round.cards[seat]?.[round.hole],putts:round.puttCards[seat]?.[round.hole]})).filter(r=>r.prof);
 const key=[round.uid,round.hole,round.holeComplete,round.finished,...rows.map(r=>`${r.prof.id}:${r.seat}:${r.score}:${r.putts}`)].join('|');
 if(key===profileSynced)return;profileSynced=key;
 for(const r of rows)syncHole(r.prof,profileMeta(r.seat),{...holeFacts(),score:r.score,putts:r.putts,gained:Number.isFinite(r.score)&&round.mode!=='scramble'?holeGainedFor(r.seat):null});
 // XP FOR THE HOLE AND THE ROUND (Phase 4). Worked out from the card on every
 // save and kept under one key per hole, so a hole is never paid twice and a
 // mulligan that un-holes a putt takes the hole's XP back with it.
 const was=new Map(rows.map(r=>[r.prof.id,levelOf(r.prof.xp).level]));
 for(const r of rows){
  const h=r.prof.rounds.find(e=>e.id===round.uid)?.card?.[round.hole]||{},before=r.prof.xp||0,items=[];
  const parts=Number.isFinite(r.score)?holeXpParts({strokes:r.score,par:holePar(course),fairway:!!h.fairway,gir:!!h.gir}):[],mult=xpMult(r.seat);
  const got=award(r.prof,`${round.uid}:h${round.hole}`,withMult(sumParts(parts),mult));
  // A hole paid in full is told part by part; a re-scored one (a mulligan, a
  // decimal putting change) as one line.
  if(got>0)items.push(...(got===withMult(sumParts(parts),mult)?parts:[{label:'Hole re-scored',xp:got}]));
  skinsXp(r.prof,r.seat,items);
  if(round.finished&&!round.endless&&roundXp(round.holes)){
   if(award(r.prof,`${round.uid}:round`,roundXp(round.holes))>0)items.push({label:`Finished ${round.holes} holes`,xp:roundXp(round.holes)});
   if(award(r.prof,`${round.uid}:win`,wonRound(r.seat)?XP.win:0)>0)items.push({label:{match:'Won the match',scramble:'Won the scramble',skins:'Won the skins'}[round.mode],xp:XP.win});
   if(dailyXp(r.prof)>0)items.push({label:'First round today',xp:XP.daily});
  }
  // ACHIEVEMENTS (Phase 7, achievements.js): the hole's -- a birdie, an ace, an
  // up-and-down from sand -- and, once the round is over, the round's.
  const earned=[],prog=(r.prof.progress||=blankProgress());
  if(Number.isFinite(r.score)){
   earned.push(...holeAchievements({score:r.score,par:holePar(course)}));
   if(sandSave(h.sand,r.score)&&markOnce(prog,`${round.uid}:h${round.hole}:sand`))r.prof.counters.sandSaves=(r.prof.counters.sandSaves||0)+1;
  }
  if(round.finished&&!round.endless&&markOnce(prog,`${round.uid}:done`)){
   prog.rounds++;if(settings.biome&&!prog.biomes.includes(settings.biome))prog.biomes.push(settings.biome);
   const card=r.prof.rounds.find(e=>e.id===round.uid)?.card||[];
   earned.push(...roundAchievements({holes:card.map(c=>c&&{par:c.par,score:c.score,fairway:c.fairway}),index:profileSummary(r.prof).handicap.index,floodlit:!!view.daylight?.floodlights,biome:settings.biome}));
   weeklyRoundDone(r.prof,r.seat,items);
   skinsRoundDone(r.prof,r.seat);
  }
  roundGoalDone(r.prof,r.seat,items);
  earned.push(...countedAchievements(r.prof));
  payAchievements(r.prof,earned,items);
  queueXpGain(r.prof,items,before,mult);
 }
 for(const r of rows){const now=levelOf(r.prof.xp).level;if(now>was.get(r.prof.id))queueLevelUp(r.prof,now,was.get(r.prof.id));}
 storeProfiles(profiles);
 checkGoalOver();
}
// WHAT A GOLFER WEARS (Phase 5; rewards.js, ball-finishes.js): their ball
// finish, tracer and title, each what they chose if their level has earned it
// and the starting look if not. Someone with no profile -- the menu's showcase
// hole -- wears the starting look.
function looksOf(prof){
 const level=prof?levelOf(prof.xp).level:1,w=prof?.worn,e=prof?.achievements;
 return {level,ball:wornItem(w,'ball',level),tracer:wornItem(w,'tracer',level),title:wornItem(w,'title',level,e),frame:wornItem(w,'frame',level),skin:wornItem(w,'skin',level)};
}
const seatLooks=seat=>looksOf(profileOf(round?.players?.[seat]));
// Pay newly earned achievements through the ledger (one key each, so never
// twice) and name them in the XP popup; a toast says when one brings a title.
// THE COURSE OF THE WEEK, FINISHED (Phase 7, weekly.js): the golfer's gross
// score for the eighteen -- their team's in a scramble -- recorded for the
// week; 150 XP for the first finished round of the week, 50 for beating their
// best that week; and the week counted for the Streak achievement.
// SKINS (skins.js; a round format since 16 October 2026). 30 XP a skin, paid
// the moment the hole is decided, one ledger key a hole: every hole up to the
// one being played is worked out again from the card on each save, so a
// mulligan that undoes the winning putt takes its skins back, and a skin
// decided while a golfer without a profile holed out last is still paid.
// Not multiplied by the Swing Meter difficulty -- like the round's own XP it
// is for the result, not the swing. A round the Skins CHALLENGE already paid
// at its finish (`<round>:skins`) is not paid again hole by hole.
function skinsXp(prof,seat,items){
 if(round.mode!=='skins'||prof.xpLog?.[`${round.uid}:skins`])return;
 const k=skins(round.cards,decidedHoles(round));
 for(let h=0;h<=round.hole;h++){
  const e=k.perHole[h],xp=e&&e.winner===seat?e.value*XP.skin:0;
  if(award(prof,`${round.uid}:skin:h${h}`,xp)>0)items.push({label:`Won ${skinsText(e.value)}`,xp});
 }
}
// A SKINS ROUND, FINISHED: the skins won go on the record (My profile).
function skinsRoundDone(prof,seat){
 if(round.mode!=='skins')return;
 recordChallenge(prof,'skins',skins(round.cards,decidedHoles(round)).won[seat]||0);
}
function weeklyRoundDone(prof,seat,items){
 if(!round.weekly)return;
 const team=round.players[seat]?.team,card=round.mode==='scramble'?round.teamCards[team]:round.cards[seat];
 if(!card||card.filter(Number.isFinite).length<round.holes)return;
 // Marked with what it was played in (C6): the weather choice and the wind's
 // level (one board, the owner's A).
 const score=Math.round(sumScores(card)),got=recordWeekly(prof,round.weekly,score,weeklyMark({weather:settings.weather,wind:windOf(settings).wind}));
 if(got.first&&award(prof,`${round.weekly}:first`,WEEKLY_XP.first)>0)items.push({label:'Course of the week',xp:WEEKLY_XP.first});
 if(got.better&&award(prof,`${round.uid}:weekbest`,WEEKLY_XP.best)>0)items.push({label:'Best this week',xp:WEEKLY_XP.best});
 const prog=(prof.progress||=blankProgress()),w=weekIndex();if(!prog.weeks.includes(w))prog.weeks.push(w);
}
function payAchievements(prof,ids,items){
 for(const id of earn(prof,ids)){
  const a=achievement(id);
  if(award(prof,`ach:${id}`,a.xp)>0)items.push({label:`Achievement: ${a.name}`,xp:a.xp});
  if(a.title)toast(`${prof.name} earned ${a.name}, and the title “${a.title}”. Wear it from My profile.`);
 }
}
const titleName=id=>id?reward('title',id)?.name||'':'';
// THE METER SKIN (Phase 6, rewards.js METER_SKINS): colours set on the meter
// as custom properties its stylesheet reads; zones and timing untouched.
function applyMeterSkin(id){
 const el=$('swingMeter');if(!el||el.dataset.skin===id)return;
 const s=meterSkin(id);el.dataset.skin=id;
 for(const [k,v] of Object.entries({track:s.track,edge:s.edge,zone:s.zone,perfect:s.perfect,marker:s.marker,target:s.target,flash:s.flash}))el.style.setProperty('--sm-'+k,v);
 el.toggleAttribute('data-rainbow',!!s.rainbow);
}
// THE BALL AS A PICTURE: the finish drawn face on (ball-finishes.js
// ballPixels, the rule the 3D ball is painted from), as an image, kept per
// finish and size. The profile picture everywhere the golfer is shown.
const ballPics=new Map();
function ballPicture(id,size=96){
 const k=id+':'+size;
 if(!ballPics.has(k)){const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').putImageData(new ImageData(ballPixels(id,size),size,size),0,0);ballPics.set(k,c.toDataURL());}
 return ballPics.get(k);
}
// THE FRAME (Phase 6): a ring of the badge's metal round the picture -- the
// image's own padding over a background of it. Fairway Master's moves.
// A plain colour is one colour all round; an animated frame hands its three
// colours to the movement style.css names by `data-anim` (15 October 2026).
const frameAttr=id=>{const f=FRAMES[id]||FRAMES.rookie;
 if(f.solid)return ` style="--frame:${f.solid}"`;
 if(f.anim)return ` style="--f1:${f.colours[0]};--f2:${f.colours[1]};--f3:${f.colours[2]}" data-anim="${f.anim}"`;
 return ` style="--frame:conic-gradient(from 210deg,${f.from},${f.to},${f.from},${f.to},${f.from})"${f.rainbow?' data-rainbow':''}`;};
// AN ANIMATED FRAME BREAKS OUT OF ITS RING (the owner, 15 October 2026: "the
// flames look like the profile icon is actually on fire, not just a weird
// circle around it"): the picture sits in a wrapper whose two layers, drawn by
// style.css per `data-fx`, burn, sparkle, ripple or drift beyond the circle.
const framedPicture=(ball,frame,cls='')=>{
 const img=`<img class="ball-avatar framed${cls?' '+cls:''}" src="${ballPicture(ball)}" alt="" aria-hidden="true"${frameAttr(frame)}>`,fx=FRAMES[frame];
 return fx?.anim?`<span class="frame-fx" data-fx="${fx.anim}" style="--f1:${fx.colours[0]};--f2:${fx.colours[1]};--f3:${fx.colours[2]}">${img}</span>`:img;
};
const ballAvatar=(prof,cls='')=>{const l=looksOf(prof);return framedPicture(l.ball,l.frame,cls);};
// THE CHALLENGES IN PLAY (16 October 2026: challenges.js is the table,
// challenge-play.js the rules, challenge-spots.js where the balls go).
//
// START. A hole challenge grows the Challenge Course -- one fixed course for
// everybody (the owner, 16 October 2026) -- like any round, then goes to the
// hole its rule picks with `challenge` set, so nothing about it is saved or
// counted as a round. A range challenge opens the range. Either way the
// putting is hole out while it lasts, and the golfer's own setting comes back
// with the next round (`restorePutting`).
// THE CHALLENGE OF THE WEEK (`week`, weekly.js) is the date's pick, played on
// the course of the week (range ones on the range) with spots seeded from the
// week's seed; a week whose course has no hole for it plays the next of the
// cycle that fits, and says so.
async function startChallenge(id,group,{week=false}={}){
 const wk=week?weeklyChallenge():null;
 if(wk)id=wk.id;
 let def=challengeDef(id);
 const weekFor=d=>wk?{key:challengeWeekKey(d.id),index:wk.index}:null;
 // From a range challenge's results card, *Other challenges* starts the next
 // one while still on the range: leave it first, as the menu would, or a
 // course challenge would play in range mode and a range one would remember
 // the range as the course to go back to.
 if(rangeMode){rangeMode=false;closeRangeBox();restoreCourse();}
 if(def.where==='range'){
  // Entering the range saves the round slot (it keeps the course to go back
  // to), so a range challenge holds saving off until `challenge` is set: a
  // smoke run found Curve it writing the slot, 16 October 2026.
  challengeStarting=true;
  try{
   await enterRange({players:group.players,challenge:true});
   if(!rangeMode||appMode!=='play')return;
   const plan=planChallenge(def,{range:{mat:round.position,marks:rangeTargets()}});
   beginChallenge(def,{...plan,pin:course.pin,length:0},'the driving range',weekFor(def));
  }finally{challengeStarting=false;}
  return;
 }
 const s=wk?weeklySettings():challengeCourseSettings(),name=wk?`${suggestCourseName(s)} · Week ${isoWeek().week}`:CHALLENGE_COURSE_NAME;
 // Today's 4 mph toward 65 degrees, fixed: the medals were set in it, so a
 // challenge stays the same test (*THE ROUND'S WIND*). The week's challenge
 // too, though it plays on the course of the week.
 await startRoundOn(s,{...group,mode:'stroke'},name,{quiet:true,...roundAir('challenge')});
 if(appMode!=='play'||!world)return;
 // WHERE IT PLAYS (challenge-spots.js `planChallenge`, which the tests use
 // too): its hole and spots, or its spots across holes. Greens in regulation's
 // par 4 spots follow the shortest driver in the group -- a stock 250 for the
 // week's, so everyone plays the same balls.
 const holes=world.holes.map(h=>holeAdapter(h,round.tee));
 const plan=d=>planChallenge(d,{holes,seed:s.seed,driver:wk?250:Math.min(...round.players.map(driverCarry))});
 let p=plan(def);
 if(!p&&wk)for(const other of wk.next.map(challengeDef).filter(d=>d.where==='course')){const q=plan(other);if(q){toast(`This week's course has no hole for ${def.name}: ${other.name} instead.`);def=other;p=q;break;}}
 if(!p){toast(`${name} has no hole for ${def.name} in this version of Fairway.`);return;}
 // Moving to the hole saves (loadCourse), and `challenge` is only set once the
 // hole is loaded: hold saving off in between, or the Challenge Course's round
 // lands in the Continue slot (the smoke journey caught it, 16 October 2026).
 challengeStarting=true;
 try{
  rememberPutting();round.putting={...round.putting,mode:'holeout'};
  round.hole=p.hole;round.beginHole();loadCourse();
  beginChallenge(def,{...p,pin:course.pin,length:course.routeLength/YARD},name,weekFor(def));
 }finally{challengeStarting=false;}
}
// A golfer's driver carry, in yards, from their own bag: what the distance
// medals are measured against. No driver: the longest club.
function driverCarry(player){
 let bag;try{bag=bagFor(player);}catch{bag=stockBag();}
 const d=bag.find(c=>c.kind==='driver');return d?d.carry:Math.max(...bag.map(c=>c.carry));
}
// THE PLAY BEGINS: each golfer's part and the calls (challenge-spots.js
// `playContext`), then challenge-play.js takes over. A challenge across holes
// has no one hole (`challenge.hole` null); its turns say which.
function beginChallenge(def,plan,name,week=null){
 hideForecast();
 const kinds=p=>{try{return bagFor(p).map(c=>({kind:c.kind,carry:c.carry}));}catch{return [];}};
 const pc=playContext(def,{hole:holeAdapter(course,round.tee),callSeed:plan.callSeed,players:round.players.map(p=>({driver:driverCarry(p),hand:p.hand,clubs:kinds(p)}))});
 if(!pc){toast('No fairway for the zone on this hole.');return;}
 const hole=def.where==='range'||def.hole==='course'?null:plan.hole;
 challenge={id:def.id,def,name,hole,week,info:{seats:round.players.length,spots:plan.spots,targets:plan.targets,calls:pc.calls,ctx:pc.ctx,pin:plan.pin,length:plan.length,pins:plan.pins,lengths:plan.lengths},uid:'c'+Date.now().toString(36),done:false,summary:null};
 challenge.play=newPlay(def.id,challenge.info);
 round.active=0;round.strokes=round.players.map(()=>0);
 placeForTurn();setUpTurn();
 toast(`${week?'Challenge of the week: ':''}${def.name}${hole!=null?` on hole ${hole+1}`:''} of ${name}.`);
}
// THE BALL ABOUT TO BE PLAYED: on its spot, back on the tee (or the mat),
// or -- playing a spot out -- where the last one stopped. `aimAt` is where the
// turn starts aimed: the range target, the zone, or the called carry.
function placeForTurn(from=null){
 const c=challenge,t=turn(c.play),seat=t.seat,p=from||t.spot;
 // A challenge across holes moves on when the turn's hole is not this one.
 // Saving stands aside on its own: `challenge` is set.
 if(t.hole!=null&&t.hole!==round.hole){round.hole=t.hole;round.beginHole();round.strokes=round.players.map(()=>0);loadCourse();}
 // Bingo Bango Bongo: every golfer's ball where it lies (the engine keeps them).
 if(c.def.order==='holes'){const st=c.play,tee=st.spots[Math.min(st.h,st.spots.length-1)];round.positions=round.players.map((_,s)=>{const q=st.pos?.[s]||tee;return {x:q.x,z:q.z};});}
 if(p)round.positions[seat]={x:p.x,z:p.z};
 else if(!rangeMode){const tee=teeOn(playTees(course),round.teeOf(seat))||Object.values(playTees(course))[0];round.positions[seat]={x:tee.x,z:tee.z};}
 round.active=seat;round.teePlaced=true;round.strokes[seat]=c.def.order==='spotOut'||c.def.order==='holes'?t.strokes:0;
 const at=round.positions[seat];
 c.aimAt=t.target?{x:t.target.x,z:t.target.z}:t.zone?{...t.zone}:typeof t.call==='number'?{x:at.x,z:at.z+t.call*YARD}:null;
}
// THE CLUB FOR A TURN: the one the challenge asks for (the nearest the bag
// holds), or the one for the distance to what it aims at.
function challengeClub(){
 const c=challenge,p=round.position;if(!c||course.surface(p.x,p.z)==='green')return;
 const list=Object.entries(clubs).filter(([id])=>id!=='putter');
 // The club asked of this golfer was settled at the start from their bag
 // (challenge-spots.js `playContext`); scoring holds them to the same one.
 if(c.def.club){const kind=c.info.ctx[round.active]?.club||c.def.club,id=list.find(([,k])=>k.kind===kind)?.[0];if(id)$('club').value=id;}
 else if(c.aimAt){const d=Math.hypot(c.aimAt.x-p.x,c.aimAt.z-p.z)/YARD;$('club').value=list.sort((a,b)=>Math.abs(a[1].carry-d)-Math.abs(b[1].carry-d))[0][0];}
 $('monClub').value=$('club').value;
}
// EVERY BALL goes to the play (challenge-play.js), which says what it scored
// and who is up; this only puts the next ball down.
function challengeShot(result){
 const c=challenge;if(c.done)return;
 const origin=lastShot?.shot?.origin||round.position,rest=result.hazard?null:course.surface(result.end.x,result.end.z);
 const e=playBall(c.play,ballFacts({origin,result,rest,club:lastShot?.kind||null}));
 const out=e.outs?.length?`Out: ${e.outs.map(s=>round.players[s].name).join(', ')}.`:'';
 if(e.text||out)toast([e.text,out].filter(Boolean).join(' '));
 if(e.done){finishChallenge();return;}
 placeForTurn(e.again?e.from:null);setUpTurn();
}
// THE END: each golfer's score and medal, their record, and the pay
// (progression.js `challengePay`: first medals once, a play's pay inside the
// day's allowance, a new best once a day) -- one ledger entry a golfer a play.
// The week's challenge keeps its own best for the week instead of the
// challenge's record (it is a different course), pays its own (weekly.js
// `recordChallengeWeek`), and counts the week towards Weekly Regular. Then
// the medal achievements.
function finishChallenge(){
 const c=challenge;c.done=true;
 c.summary=results(c.play).map(r=>{
  const p=round.players[r.seat],prof=profileOf(p);let best=false,capped=false,weekBest=false;
  if(prof){
   settleMedals(prof);
   const before=prof.xp||0,mult=xpMult(r.seat);
   const versus=isVersus(c.def);
   best=c.week||versus?false:recordChallenge(prof,c.id,r.score);
   if(versus)recordChallenge(prof,c.id,{won:!!r.score?.won});
   const pay=challengePay(prof,{id:c.id,medal:r.medal,best,long:!!c.def.long,mult,won:versus&&!!r.score?.won});capped=pay.capped;
   const items=[...pay.parts];let xp=pay.xp;
   if(c.week){
    const w=recordChallengeWeek(prof,c.week.key,r.score,r.medal,Date.now(),mult);items.push(...w.parts);xp+=w.xp;weekBest=w.first||w.better;
    const prog=(prof.progress||=blankProgress());(prog.chalWeeks||=[]);if(!prog.chalWeeks.includes(c.week.index))prog.chalWeeks.push(c.week.index);
   }
   if(xp>0)award(prof,`chal:${c.uid}:${r.seat}`,xp);
   payAchievements(prof,countedAchievements(prof),items);
   if(items.length)queueXpGain(prof,items,before,mult);
  }
  return {name:p.name,seat:r.seat,text:r.text,medal:r.medal,best,weekBest,capped};
 });
 storeProfiles(profiles);drawChallengeBar();
 setTimeout(()=>{if(challenge===c)openPanel('challenge');},1800);
}
// Old records turn into medals once, before a golfer's first medal is paid
// (challenges.js `medalsFromRecords`), measured against their own driver.
function settleMedals(prof){if(prof&&!prof.medals&&medalsFromRecords(prof,{driver:driverCarry({profile:prof.id,name:prof.name})}))return true;return false;}
// THE BAR beside the shot controls: which challenge, who is up, which ball,
// the call, the score so far.
function drawChallengeBar(){
 const el=$('challengeBar');if(!el)return;
 const goal=!challenge&&round?.goal&&appMode==='play'&&!menuBackdrop;
 el.hidden=!(challenge||goal)||appMode!=='play';if(el.hidden)return;
 if(goal){el.innerHTML=goalBarText();return;}
 const c=challenge;
 el.innerHTML=`<b>${c.week?'This week · ':''}${escape(c.def.name)}</b><span>${round.players.length>1&&!c.done?escape(round.player.name)+' · ':''}${escape(progressText(c.play))}</span>`;
}
const MEDAL_PIPS=m=>`<span class="medal-pips" aria-label="${m?MEDALS[m]:'No medal'}">${[1,2,3].map(k=>`<i class="m${k}${m>=k?' on':''}"></i>`).join('')}</span>`;
// A golfer's ball in its frame, or their initial on their colour: Round
// complete's rows and the challenge results both.
function seatPicture(i){const prof=profileOf(round.players[i]),l=prof?looksOf(prof):null;return l?framedPicture(l.ball,l.frame,'rh-ballpic'):`<span class="chip-dot" style="background:${playerColour(i)};color:${PLAYER_INK}">${escape(round.players[i]?.name?.[0]||'P')}</span>`;}
// THE RESULTS OF A CHALLENGE IN ROUND COMPLETE'S PIECES (audit 5, 22 October
// 2026: a line of small print and three full-width bars, nothing like the end
// of a round). The challenge as the headline, where it was played under it, a
// slanted row for each golfer -- their ball, name, medal and result -- and
// the same row of buttons. The words keep their case; the capitals are CSS.
function challengeResultHtml({title,line='',where,rows,note='',actions}){
 return `<section class="rh-results rh-chal"><div class="rh-res-head"><h2>${title}</h2>${line?`<strong>${line}</strong>`:''}<small>${where}</small></div>`
  +`<div class="rh-res-stand">${rows.map(r=>`<div class="rh-res-row"><span class="rh-res-pic">${seatPicture(r.seat)}</span><span class="rh-res-who"><span class="rh-res-name">${escape(r.name)}</span><span class="rh-res-gain">${r.pips}<span>${r.text}</span></span></span></div>`).join('')}</div>`
  +note+`<div class="rh-res-actions">${actions}</div></section>`;
}
function renderChallengeResult(content){
 const c=challenge;
 if(!c&&goalSummary){renderGoalResult(content);return;}
 if(!c?.summary){content.innerHTML='<p>No challenge has finished.</p>';return;}
 content.innerHTML=challengeResultHtml({title:escape(c.def.name),line:c.week?'Challenge of the week':'',
  where:`${c.hole!=null?`Hole ${c.hole+1} · `:''}${escape(c.name)}`,
  rows:c.summary.map(s=>({seat:s.seat,name:s.name,pips:c.def.medals?MEDAL_PIPS(s.medal):'',
   text:`${escape(s.text)}${s.medal?` · ${MEDALS[s.medal].toLowerCase()}`:''}${s.best?' · <em>a new best</em>':''}${s.weekBest?' · <em>best this week</em>':''}`})),
  note:c.summary.some(s=>s.capped)?`<p class="note">Today's challenge XP for playing again is used up (${CHALLENGE_PAY.dayCap} a day). Medals and records still count, and first medals still pay.</p>`:'',
  actions:'<button type="button" class="primary" id="challengeAgain">Play it again</button><button type="button" class="secondary" id="challengeOthers">Other challenges</button><button type="button" class="secondary" id="challengeMenu">Main menu</button>'});
 $('challengeAgain').onclick=()=>{
  challenge={...c,uid:'c'+Date.now().toString(36),done:false,summary:null,play:newPlay(c.id,c.info)};
  closePanel();round.strokes=round.players.map(()=>0);placeForTurn();setUpTurn();
 };
 $('challengeOthers').onclick=()=>{challengeSetup=true;openPanel('round');};
 $('challengeMenu').onclick=()=>{closePanel();openMenu();};
}
// THE CHALLENGES SCREEN: a tab for each group, a card for each challenge with
// its medals and the best, and under them the chosen one -- how it plays, what
// each medal asks, the group, Start. Nothing is locked.
let challengeTab='tee',challengeWeekPick=false,challengeStep=0,challengeShown=null;
// The week's challenge, as its card and the screen say it: which, where, and
// the main golfer's best and medal this week.
function weekChallengeInfo(me){
 const wk=weeklyChallenge(),def=challengeDef(wk.id),s=weeklySettings(),rec=me?.challengeWeek?.[challengeWeekKey(wk.id)];
 const where=def.where==='range'?'on the driving range':`on the course of the week (week ${isoWeek().week}, ${BIOMES[s.biome]?.name||s.biome})`;
 return {def,where,rec,best:rec?.best!=null?challengeScoreText(def,rec.best):null};
}
function renderChallengeSetup(content){
 const me=mainProfile(profiles);if(settleMedals(me))storeProfiles(profiles);
 if(!challengeDef(challengePick))challengePick=CHALLENGES[0].id;
 if(!GROUPS.some(g=>g.id===challengeTab))challengeTab=challengeDef(challengePick).group;
 // The list shows the chosen challenge's own tab, so the detail and the list
 // agree (UI/UX pass, 21 October 2026: it showed Closest to the pin beside Off the tee).
 if(!challengeWeekPick&&challengeDef(challengePick).group!==challengeTab)challengeTab=challengeDef(challengePick).group;
 const week=weekChallengeInfo(me);
 const def=challengeWeekPick?week.def:challengeDef(challengePick),medals=me?.medals||{},have=g=>challengesIn(g).reduce((a,c)=>a+(medals[c.id]||0),0);
 const weekCard=`<button class="chal-card chal-week${challengeWeekPick?' on':''}" data-chal-week aria-pressed="${challengeWeekPick}"><small>Challenge of the week · until Sunday</small><b>${escape(week.def.name)}</b>${MEDAL_PIPS(week.rec?.medal||0)}<small>${escape(week.where)}${week.best?` · your best this week ${escape(week.best)}`:''}</small></button>`;
 const tab=g=>`<button class="panel-tab${challengeTab===g.id?' active':''}" role="tab" aria-selected="${challengeTab===g.id}" data-chal-tab="${g.id}">${escape(g.name)}${challengesIn(g.id).some(c=>c.medals)?` <small>${have(g.id)}/${challengesIn(g.id).filter(c=>c.medals).length*3}</small>`:''}</button>`;
 const card=c=>`<button class="chal-card${!challengeWeekPick&&c.id===challengePick?' on':''}" data-challenge="${c.id}" aria-pressed="${!challengeWeekPick&&c.id===challengePick}"><b>${escape(c.name)}</b>${c.medals?MEDAL_PIPS(medals[c.id]||0):''}<small>${me?escape(bestText(me,c.id)):''}</small></button>`;
 const ctx={driver:me?driverCarry({profile:me.id,name:me.name}):250,length:160};
 const asks=medalTargets(def,ctx).map((v,i)=>`<li>${MEDAL_PIPS(i+1)}<b>${MEDALS[i+1]}</b><span>${escape(def.scale==='lengthFeet'?`within ${Math.round(def.medals[i]*100)}% of the hole's length`:targetText(def,v))}${medals[def.id]>i?' · yours':''}</span></li>`).join('');
 const where=challengeWeekPick?`This week everyone plays it ${week.where}, the same balls on every copy of Fairway. The first finish this week earns ${WEEKLY_CHALLENGE_XP.first} XP, beating your best this week ${WEEKLY_CHALLENGE_XP.better} (once a day), and a gold ${WEEKLY_CHALLENGE_XP.gold} (once a week), besides the challenge's own medals.`
  :def.where==='range'?'On the driving range.'
  :def.goal==='suddendeath'?'A real endless run on new holes: it saves, goes in your history and earns round XP, with the medals on top.'
  :def.goal==='bogeyfree'?`A real nine-hole round on ${CHALLENGE_COURSE_NAME}'s nine: it saves, goes in your history, counts for your handicap and earns round XP, with the medals on top.`
  :def.who==='group'?`For two to four golfers, on ${CHALLENGE_COURSE_NAME}. It is won, not medalled; your record is games won.`
  :`On ${CHALLENGE_COURSE_NAME}, the same holes for everyone.`;
 challengeShown={name:def.name,line:challengeWeekPick?`This week · ${week.where}`:def.where==='range'?'On the driving range':def.goal==='suddendeath'?'An endless run on new holes':`On ${CHALLENGE_COURSE_NAME}`,group:def.who==='group'};
 const mine=!me?'':challengeWeekPick?(week.best?`${me.name}'s best this week: ${week.best}.`:`${me.name} has not played it this week.`):challengeRecordText(me,def.id);
 content.innerHTML=`<div class="chal-cards chal-week-row">${weekCard}</div>`
  +`<div class="panel-tabs chal-tabs" role="tablist" aria-label="Challenges">${GROUPS.map(tab).join('')}</div>`
  +`<div class="chal-cards">${challengesIn(challengeTab).map(card).join('')}</div>`
  +`<h3>${challengeWeekPick?'This week: ':''}${escape(def.name)}</h3><p>${escape(def.how)}</p><p class="note">${escape(where)}${def.scale==='driverPlus'||def.scale==='driverShare'?` Medals are measured against your own driver (${Math.round(ctx.driver)} yd in your bag).`:''}</p>`
  +(def.medals?`<ul class="medal-asks">${asks}</ul>`:'')+`${mine?`<p class="note">${escape(mine)}</p>`:''}`
  +`<h3>Your group</h3><div class="players-list" id="playerRows"></div><p id="formatNote" class="note"></p><p class="field-error" id="roundError"></p>`
  +`<button class="primary" data-panel-action id="challengeGo">Start ${escape(def.name)} <i data-lucide="arrow-right"></i></button>`
  +'';
 content.querySelectorAll('[data-chal-tab]').forEach(b=>b.onclick=()=>{challengeTab=b.dataset.chalTab;challengePick=challengesIn(challengeTab)[0].id;challengeWeekPick=false;openPanel('round');});
 content.querySelectorAll('[data-challenge]').forEach(b=>b.onclick=()=>{challengePick=b.dataset.challenge;challengeWeekPick=false;openPanel('round');});
 content.querySelector('[data-chal-week]').onclick=()=>{challengeWeekPick=true;openPanel('round');};
 groupEditor('playerRows',round.players,()=>{});
 $('challengeGo').onclick=async()=>{
  if(flight){toast('Finish the current shot first.');return;}
  let group;
  // The same rules for everyone (challenges.js CHALLENGE_RULES), not the house rules.
  try{group=challengeGroup(readDraft());new Round(group);}
  catch(e){$('roundError').textContent=e.message;return;}
  if(def.who==='group'&&group.players.length<2){$('roundError').textContent=`${def.name} is for two to four golfers: add someone to the group.`;challengeSheet?.go(1);return;}
  challengeSetup=false;closePanel();
  if(def.where==='round'){try{await startGoalRound(def,group);}catch(e){toast(e.message);}return;}
  try{await startChallenge(def.id,group,{week:challengeWeekPick});}catch(e){toast(e.message);}
 };
}
const bestText=(prof,id)=>{const def=challengeDef(id),s=recordScore(id,prof.challenges?.[id]);if(isVersus(def)){const r=prof.challenges?.[id];return r?`Won ${r.won} of ${r.plays}`:'Not played';}return s==null?'Not played':`Best ${challengeScoreText(def,s)}`;};
const challengeRecordText=(prof,id)=>{const r=prof.challenges?.[id];
 if(isVersus(challengeDef(id)))return r?`${prof.name}: won ${r.won} of ${r.plays}.`:`${prof.name} has not played it yet.`;
 if(id==='skins')return `${prof.name}: ${r.won} skin${r.won===1?'':'s'} in ${r.games} game${r.games===1?'':'s'}.`;
 const def=challengeDef(id),s=recordScore(id,r);
 return s==null?`${prof.name} has no record here yet.`:`${prof.name}'s best: ${challengeScoreText(def,s)}${r.plays?` · played ${r.plays} time${r.plays===1?'':'s'}`:''}.`;};
// ROUNDS WITH A GOAL (round-goals.js): Sudden death is an endless run with
// the goal on it, Bogey-free nine a nine-hole round on the Challenge Course's
// nine. They are real rounds -- `challenge` stays null, so they save, resume
// and pay as any round -- and `syncProfile` hands each golfer to
// `roundGoalDone` as their goal is decided, once a round (`markOnce`).
const goalDef=goal=>CHALLENGES.find(c=>c.goal===goal);
let goalSummary=null,goalShown='';
async function startGoalRound(def,group){
 goalSummary=null;
 if(def.goal==='suddendeath'){await startEndless({...group,mode:'stroke',goal:'suddendeath'});return;}
 // On the Challenge Course, so in its fixed wind like every challenge there
 // (PLACED); Sudden death is an Endless run and draws its own.
 await startRoundOn(challengeCourseSettings(9),{...group,mode:'stroke',goal:'bogeyfree'},`${CHALLENGE_COURSE_NAME} · the nine`,roundAir('challenge'));
}
function roundGoalDone(prof,seat,items){
 if(!round.goal)return;
 const st=goalStatus(round.goal,round),me=st.seats[seat],def=goalDef(round.goal),prog=(prof.progress||=blankProgress());
 if(!me?.out||!markOnce(prog,`${round.uid}:goal`))return;
 settleMedals(prof);
 const medal=medalOf(def,me.score,{}),best=recordChallenge(prof,def.id,me.score);
 const pay=challengePay(prof,{id:def.id,medal,best,long:true,mult:1});
 if(award(prof,`${round.uid}:goal`,pay.xp)>0)items.push(...pay.parts);
}
// Once every golfer's goal is decided: the card, once a round a session.
function checkGoalOver(){
 if(!round?.goal||menuBackdrop||goalShown===round.uid)return;
 const st=goalStatus(round.goal,round);if(!st.over)return;
 goalShown=round.uid;const def=goalDef(round.goal),uid=round.uid;
 goalSummary={def,uid,group:{players:round.players.map(p=>({...p})),tee:round.tee},rows:st.seats.map((x,seat)=>({seat,name:round.players[seat].name,score:x.score,medal:medalOf(def,x.score,{}),text:challengeScoreText(def,x.score)}))
  .sort((a,b)=>(def.better==='low'?a.score-b.score:b.score-a.score)||a.seat-b.seat)};
 setTimeout(()=>{if(round?.uid===uid&&!challenge)openPanel('challenge');},2600);
}
function goalBarText(){
 const def=goalDef(round.goal),st=goalStatus(round.goal,round);
 const who=st.seats.map((x,seat)=>`${round.players.length>1?escape(round.players[seat].name)+' ':''}${round.goal==='suddendeath'?(x.out?`out at ${x.score}`:`${x.score} at par or better`):`${x.score} bogey${x.score===1?'':'s'}`}`).join(' · ');
 return `<b>${escape(def.name)}</b><span>${who}</span>`;
}
function renderGoalResult(content){
 const g=goalSummary,def=g.def;
 content.innerHTML=challengeResultHtml({title:escape(def.name),line:'Decided',
  where:escape(playingCourseName()),
  rows:g.rows.map(r=>({seat:r.seat,name:r.name,pips:MEDAL_PIPS(r.medal),text:`${escape(r.text)}${r.medal?` · ${MEDALS[r.medal].toLowerCase()}`:''}`})),
  note:round?.goal==='suddendeath'&&round.uid===g.uid?'<p class="note">The run goes on if you want it to; nothing more counts for the goal.</p>':'',
  actions:'<button type="button" class="primary" id="goalAgain">Play it again</button><button type="button" class="secondary" id="challengeOthers">Other challenges</button><button type="button" class="secondary" id="challengeMenu">Main menu</button>'});
 $('goalAgain').onclick=async()=>{closePanel();try{await startGoalRound(def,{...g.group,mode:'stroke'});}catch(e){toast(e.message);}};
 $('challengeOthers').onclick=()=>{challengeSetup=true;openPanel('round');};
 $('challengeMenu').onclick=()=>{closePanel();openMenu();};
}
// MY PROFILE: the medals, then the records -- every challenge played, by tab,
// and the skins won in skins rounds, which are kept with them (challenges.js).
function challengeRecords(profile){
 if(settleMedals(profile))storeProfiles(profiles);
 const r=profile.challenges||{},m=profile.medals||{},count=k=>Object.values(m).filter(v=>v===k).length;
 const rows=[...CHALLENGES,{id:'skins',name:'Skins'}].filter(c=>r[c.id]),week=weekChallengeInfo(profile);
 if(!rows.length&&!Object.keys(m).length&&!week.rec)return '';
 return `<h3>Challenges</h3><p class="note">${count(3)} gold · ${count(2)} silver · ${count(1)} bronze, from ${CHALLENGES.length} challenges.</p>`
  +`<p class="note">This week: ${escape(week.def.name)}, ${escape(week.where)}. ${week.best?`Best this week ${escape(week.best)}.`:'Not played yet this week.'}</p>`
  +(rows.length?`<ul class="achievement-list">${rows.map(c=>`<li class="achievement earned"><b>${escape(c.name)}</b>${c.id==='skins'?'':MEDAL_PIPS(m[c.id]||0)}<span>${escape(challengeRecordText(profile,c.id))}</span></li>`).join('')}</ul>`:'');
}
// THE XP MULTIPLIER for a golfer's hole: their Swing Meter difficulty (Easy
// 0.75, Normal 1, Hard 1.5), or 1 if they played it off a launch monitor.
// Read from how their last shot on this hole was struck; with none yet, from
// how they play.
const shotInputs=new Map();
function xpMult(seat){
 const p=round.players[seat],how=shotInputs.get(`${round.uid}:${round.hole}:${seat}`)??(playsWith(p)==='meter'||!armSwitch?'meter':'monitor');
 return how==='monitor'?XP_MULT.monitor:XP_MULT[meterDifficulty(profileOf(p))]??1;
}
// Won a match (best ball, by holes), a scramble (lowest team total), or the
// skins (the most skins alone, skins.js).
function wonRound(seat){
 const team=round.players[seat]?.team;
 if(round.mode==='match'){const d=(round.match?.A||0)-(round.match?.B||0);return d!==0&&team===(d>0?'A':'B');}
 if(round.mode==='scramble'){const teams=[...new Set(round.players.map(p=>p.team))];if(teams.length<2)return false;
  const tot=Object.fromEntries(teams.map(t=>[t,sumScores(round.teamCards[t])])),best=Math.min(...Object.values(tot));
  return tot[team]===best&&Object.values(tot).filter(v=>v===best).length===1;}
 if(round.mode==='skins')return skinsWinner(skins(round.cards,decidedHoles(round)).won)===seat;
 return false;
}
// THE XP POPUP (the owner, 14 October 2026): whenever a golfer gains XP, what
// earned it, the amount, and their level bar filling from where it was to where
// it is -- running over into the next level when it crosses one. Gains made at
// the same moment are one popup; popups queue. At the top of the screen, so it
// sits beside the hole-out banner rather than over it. With a sound for the gain
// and the fill once the owner has picked them (sound.js XP_SOUNDS; audio.js
// plays nothing until then).
const xpQueue=[];let xpTimer=null;
function queueXpGain(prof,items,before,mult=1){
 const gained=(prof.xp||0)-before;
 if(gained<=0||!items.length)return;
 const last=xpQueue.at(-1);
 if(last&&last.id===prof.id&&!last.shown){last.items.push(...items);last.after=prof.xp;last.gained+=gained;}
 else xpQueue.push({id:prof.id,name:prof.name,items:[...items],before,after:prof.xp,gained,mult});
 if(!xpTimer)xpTimer=setTimeout(()=>{xpTimer=null;showXpGain();},120);
}
// THE POPUP'S TIMING (the owner, 14 October 2026): its sounds one at a time,
// never on top of each other or of the hole's own. It waits for the hole's
// score sting to finish -- XP_AFTER_STING after the hole-out banner comes up,
// not the banner's whole stay, which left the screen still for nearly three
// seconds (the owner's second look, same day) -- then the gain; a beat;
// the fill; and on a level-up the bar stops at the top, the level-up sound plays
// on its own, and only after it does the bar fill on into the new level.
// PLACED: XP_FILL_AT after the gain, XP_FILL_MS a fill, XP_LEVEL_AT after a
// fill reaches the top, XP_LEVEL_HOLD for the level-up sound to finish, and
// XP_LINGER after the last fill; XP_AFTER_STING covers the longest chiptune
// sting (about 1.05 s at the owner's length) with a gap after it.
// tools/sound-lab/xp.html's demo copies them.
const XP_FILL_AT=650,XP_FILL_MS=700,XP_LEVEL_AT=300,XP_LEVEL_HOLD=1400,XP_LINGER=1700,XP_AFTER_STING=1600;
// Whether the popup, or the level-up banner after it, still has something to
// show: the scorecard waits for both (showHoleCompletion).
const xpBusy=()=>!!(xpQueue.length||levelUps.length||($('xpGain')&&!$('xpGain').hidden)||($('levelUp')&&!$('levelUp').hidden));
function showXpGain(){
 if(xpTimer||!xpQueue.length)return;
 const sting=XP_AFTER_STING-(performance.now()-holeOutAt);
 if($('holeOut')&&!$('holeOut').hidden&&sting>0){xpTimer=setTimeout(()=>{xpTimer=null;showXpGain();},sting);return;}
 // SEVERAL GOLFERS AT ONCE, ONE POPUP (UI/UX pass, 21 October 2026): with three
 // golfers the popups queued one after another, about three and a half seconds
 // each, and the scorecard waited for all of them. Gains waiting together now
 // show together: a line each, the bars filling side by side.
 if(xpQueue.length>1&&$('xpGain')){showXpGroup(xpQueue.splice(0));return;}
 const g=xpQueue.shift(),el=$('xpGain');if(!el)return;g.shown=true;
 const from=levelOf(g.before),to=levelOf(g.after),pct=l=>Math.round(l.into/l.need*100);
 const multNote=g.mult!==1?`<li class="xp-mult"><span>${g.mult>1?'Hard':'Easy'} ×${g.mult}</span></li>`:'';
 el.innerHTML=`<div class="xp-top"><b>+${g.gained} XP</b>${round.players.length>1?`<span>${escape(g.name)}</span>`:''}</div>`
  +`<ul class="xp-items">${g.items.map(i=>`<li><span>${escape(i.label)}</span><b>+${i.xp}</b></li>`).join('')}${multNote}</ul>`
  +`<div class="xp-level"><i class="level-badge">${from.level}</i><span class="xp-bar"><b style="width:${pct(from)}%"></b></span><small>${to.into.toLocaleString()} / ${to.need.toLocaleString()}</small></div>`;
 el.dataset.shown=String((Number(el.dataset.shown)||0)+1);
 el.hidden=true;void el.offsetWidth;el.hidden=false;
 gameAudio?.xpSound?.('gain');
 // The fill: to the end of the bar and over for each level crossed, then on to
 // where it now is.
 const bar=el.querySelector('.xp-bar b'),badge=el.querySelector('.level-badge');
 const steps=[];for(let l=from.level;l<to.level;l++)steps.push({w:100,next:l+1});steps.push({w:pct(to)});
 let i=0;const run=()=>{const s=steps[i++];if(!s)return;
  bar.style.transition=`width ${XP_FILL_MS}ms cubic-bezier(.3,.7,.3,1)`;bar.style.width=s.w+'%';gameAudio?.moment?.('xp');
  if(s.next)setTimeout(()=>{badge.textContent=s.next;el.classList.add('levelled');gameAudio?.moment?.('level');
   setTimeout(()=>{bar.style.transition='none';bar.style.width='0%';void bar.offsetWidth;run();},XP_LEVEL_HOLD);},XP_FILL_MS+XP_LEVEL_AT);};
 el.classList.remove('levelled');
 setTimeout(run,XP_FILL_AT);
 const levels=steps.length-1;
 xpTimer=setTimeout(()=>{el.hidden=true;xpTimer=null;showXpGain();showLevelUp();},XP_FILL_AT+steps.length*XP_FILL_MS+levels*(XP_LEVEL_AT+XP_LEVEL_HOLD)+XP_LINGER);
}
function showXpGroup(gs){
 const el=$('xpGain');for(const g of gs)g.shown=true;
 const pct=l=>Math.round(l.into/l.need*100);
 el.innerHTML=`<div class="xp-top"><b>+${gs.reduce((n,g)=>n+g.gained,0)} XP</b><span>THIS HOLE</span></div><ul class="xp-group">${gs.map(g=>{const to=levelOf(g.after),from=levelOf(g.before);
  return `<li><span class="xp-who">${escape(g.name)}</span><b>+${g.gained}</b><i class="level-badge">${to.level}</i><span class="xp-bar"><b style="width:${to.level>from.level?0:pct(from)}%" data-to="${pct(to)}"></b></span>${to.level>from.level?'<em>LEVEL UP</em>':''}</li>`;}).join('')}</ul>`;
 el.dataset.shown=String((Number(el.dataset.shown)||0)+1);
 el.classList.remove('levelled');el.hidden=true;void el.offsetWidth;el.hidden=false;
 gameAudio?.xpSound?.('gain');
 setTimeout(()=>{for(const b of el.querySelectorAll('.xp-bar b')){b.style.transition=`width ${XP_FILL_MS}ms cubic-bezier(.3,.7,.3,1)`;b.style.width=b.dataset.to+'%';}gameAudio?.moment?.('xp');},XP_FILL_AT);
 xpTimer=setTimeout(()=>{el.hidden=true;xpTimer=null;showXpGain();showLevelUp();},XP_FILL_AT+XP_FILL_MS+XP_LINGER);
}
// THE LEVEL-UP BANNER waits for the hole-out banner, so the score is read first.
const levelUps=[];let levelUpTimer=null;
// It names what the new level brought (rewards.js unlocksBetween) -- every
// level crossed, when one gain crosses several -- with the golfer's ball and title.
function queueLevelUp(prof,level,from=level-1){
 const got=unlocksBetween(from,level);
 const look=looksOf(prof);
 levelUps.push({name:prof.name,level,ball:look.ball,frame:look.frame,title:titleName(look.title),got});if(!levelUpTimer)levelUpTimer=setTimeout(()=>{levelUpTimer=null;showLevelUp();},450);}
function showLevelUp(){
 if(levelUpTimer||!levelUps.length)return;
 if(($('holeOut')&&!$('holeOut').hidden)||($('xpGain')&&!$('xpGain').hidden)||xpQueue.length){levelUpTimer=setTimeout(()=>{levelUpTimer=null;showLevelUp();},500);return;}
 const u=levelUps.shift(),el=$('levelUp');if(!el)return;
 const got=u.got.length?`<ul class="level-up-got">${u.got.slice(0,5).map(r=>`<li>New ${escape(KIND_NAMES[r.kind])}: <b>${escape(r.name)}</b></li>`).join('')}${u.got.length>5?`<li>and ${u.got.length-5} more</li>`:''}</ul>`:'';
 el.innerHTML=`${framedPicture(u.ball,u.frame)}<small>LEVEL UP</small><strong>Level ${u.level}</strong><span>${escape(u.name)}${u.title?` · <i>${escape(u.title)}</i>`:''}</span>${got}`;
 el.hidden=true;void el.offsetWidth;el.hidden=false;
 levelUpTimer=setTimeout(()=>{el.hidden=true;levelUpTimer=null;showLevelUp();},u.got.length?4200:2800);
}
// ONE BALL, AS ITS GOLFER'S PROFILE COUNTS IT. `before` is what was true before
// the round moved on: who hit, which stroke this was, and where it was played from.
function recordProfileShot(result,before){
 if(challenge)return;
 const prof=profileOf(round.players[before.seat]);if(!prof)return;
 const bestsBefore={...prof.bests},levelBefore=levelOf(prof.xp).level;
 const shot=latest?.shot,range=rangeMode,meta=range?null:profileMeta(before.seat);
 const pin=course?.pin,rest=result.hazard||!course?null:course.surface(result.end.x,result.end.z);
 tallyShot(prof,{range,lie:before.lie,rest,hazard:result.hazard||null,holed:!!result.holed&&!result.hazard,lipped:!!result.lipped,
  trees:result.treeHits||0,houses:result.homeHits||0,yards:(result.total||0)/YARD,airtime:result.time,mph:shot?(shot.lie?.measured?shot.lie.before:shot.speed)/MPH:NaN,
  teeShot:before.stroke===1,driver:before.driver,stroke:before.stroke,
  puttFeet:before.lie==='green'&&shot&&pin?Math.hypot(shot.origin.x-pin.x,shot.origin.z-pin.z)/.3048:NaN,
  strokes:before.stroke+(result.hazard?1:0),hole:meta?holeFacts():null},meta);
 // XP FOR THE SHOT (Phase 4), kept under its stroke so a mulligan takes it back.
 // On the number: where it came down -- the first bounce on the ground, or where
 // it stopped -- within 5% of the aim distance of the aim point; once a hole,
 // never for a putt. On the range, that alone, as a capped trickle.
 const L=lastShot,putt=before.lie==='green'||L?.kind==='putter';
 const landed=(result.contacts||[]).find(c=>Number.isFinite(c.x)&&(['green','fringe','fairway','tee','semi','rough','sand'].includes(c.what)||isGround(c.what)))||result.end;
 const on=!result.hazard&&!putt&&onTheNumber(landed,L?.aimAt,L?.aimDist);
 const xpBefore=prof.xp||0;
 if(range){if(on){const got=rangeXp(prof);if(got)queueXpGain(prof,[{label:'On the number',xp:got}],xpBefore,1);}}
 else{
  const prefix=`${round.uid}:h${round.hole}:`,stroke=before.stroke,mult=xpMult(before.seat),items=[];
  const bests=['longestDrive','longestPutt','ballSpeed'].filter(k=>(prof.bests[k]||0)>(bestsBefore[k]||0)).length;
  if(on&&!hasOnNumber(prof,prefix,stroke)&&award(prof,`${prefix}s${stroke}:number`,withMult(XP.onNumber,mult),{stroke})>0){
   items.push({label:'On the number',xp:XP.onNumber});
   prof.counters.onNumber=(prof.counters.onNumber||0)+1;payAchievements(prof,countedAchievements(prof),items);
  }
  const holed=!!result.holed&&!result.hazard,puttFeet=before.lie==='green'&&shot&&pin?Math.hypot(shot.origin.x-pin.x,shot.origin.z-pin.z)/.3048:0;
  const parts=shotXpParts({holed,fromGreen:before.lie==='green',teeShot:stroke===1,puttFeet,bests});
  if(award(prof,`${prefix}s${stroke}:shot`,withMult(sumParts(parts),mult),{stroke})>0)items.push(...parts);
  queueXpGain(prof,items,xpBefore,mult);
 }
 const levelNow=levelOf(prof.xp).level;if(levelNow>levelBefore)queueLevelUp(prof,levelNow,levelBefore);
 storeProfiles(profiles);
}
// DISCARD HAS TO ACTUALLY DISCARD. "This round and its scores are gone" was a
// lie: the guard cleared `pendingRound` in memory and left the autosave slot
// alone, so the next reload read it back and offered Continue on the round the
// player had just been told was gone. The one slot is the only thing anything
// removes, which is why this is the only `removeItem` in the app.
function clearSave(){try{localStorage.removeItem('fairway-round-v1');}catch{}}
// A ROUND'S SAVED CAMERA IS NO LONGER THE CAMERA. Camera settings are device
// preferences now -- they describe the room you are standing in, so they have to
// be the same in play, the range and the studio, and they must not arrive inside
// a round somebody shares. What a round legitimately carries is which green
// reading overlays were switched on, because that is a property of the putt you
// were in the middle of.
// THE SLOPE GRID AND THE DOWNHILL MARKERS ON BY DEFAULT, every device (the
// owner, 15 November 2026: "there is no buttons to turn on green reading.
// But lets not add buttons. Just turn on the grid and indicators by default
// for all devices" -- a phone's screen has no room for the reading buttons).
// The heat map stays off. A round saved before this carried them as false
// whether or not anyone chose that, so a saved value is kept only once the
// player has pressed one of the reading buttons (`readingChosen`).
const READING_DEFAULT={greenGrid:true,greenFlow:true,greenHeat:false};
const ROUND_CAMERA_KEYS=['greenGrid','greenFlow','greenHeat','readingChosen'];
const roundCamera=()=>Object.fromEntries(ROUND_CAMERA_KEYS.map(k=>[k,!!view.config[k]]));
function applyRoundCamera(saved){
 if(!saved||typeof saved!=='object')return;
 if(saved.readingChosen!==true)return;
 for(const k of ROUND_CAMERA_KEYS)if(typeof saved[k]==='boolean')view.config[k]=saved[k];
}
// PLAY-SCOPE SETTINGS: what belongs to the GOLFER rather than to the ground.
// These are not schema keys -- they ride along in the same object and are
// validated by their own modules -- so anything that rebuilds `settings` from
// `DEFAULT_COURSE` drops them silently rather than resetting them to a default
// you could see. `courseFallback` has always carried them out of the range; the
// endless path did not, and reset a player's bag every time they reloaded.
// `PLAY_KEYS` and `playScope` live in the schema module, next to the comment
// that explains why these keys are not schema fields in the first place.
// An endless run is a seed and a hole number, so its settings are grown rather
// than stored -- but the golfer's own are carried across, because they were
// never part of what the seed decides. `style` is deliberately NOT carried:
// endless forces cartoon, which is the mode's own choice and not a loss.
const endlessFor=(seed,hole,from)=>({...endlessSettings(endlessHole(seed,hole)),...playScope(from)});
// A fresh endless run's seed, a picker's landscapes and Surprise me. (Haunted
// Hollow's date switch went with the landscape, 2 November 2026; every
// landscape is offered all year, and since schema 50 nothing reads the date
// for a season either: the round's is the player's pick.)
const freshRunSeed=()=>newRunSeed();
const seasonalBiomes=()=>Object.entries(BIOMES);
// Surprise me is settings-schema.js `surpriseSettings`: a roll on the starting course.
// Carrying the keys is only half of it -- they have to be made live. Boot and
// import each did this by hand and `resumeRound` did not, so resuming a round
// saved under a different bag played it with the CURRENT one while the bag panel
// showed the saved yardages. One helper, called everywhere settings arrive from
// storage.
function applyPlaySettings(){
 syncClubs();
 // The ball-flight profile went with the Swing Meter (14 October 2026); a save
 // from before is migrated without it, and this catches a copy already in memory.
 delete settings.flightProfile;
 turfConfig(settings.turf);
}
// THE BAG IS THE GOLFER'S (12 October 2026). Each profile keeps its own clubs --
// names, kinds and carries the player chose -- and `clubs` is always the bag of
// whoever is up, so it is re-read every turn (`setUpTurn`) and after every edit.
// A golfer with no bag yet plays the stock one. A player with no profile on this
// device (a round from another device) plays the distances the round carried,
// the old device-wide `clubYardages`, or stock. It REPLACES the rule that a
// round resumes under the bag it was saved with: the bag now belongs to the
// golfer and travels in their profile and its backup file, not in the round.
function bagFor(player){
 // A computer golfer carries the stock bag scaled to its own drive.
 if(isComputer(player))return golferBag(skillFor(player.cpu.handicap,player.cpu.traits));
 const p=profileOf(player);
 if(p)return p.bag??stockBag();
 return stockBag(settings.clubYardages);
}
let clubPicker='';
function syncClubs(){
 let next;try{next=bagClubs(bagFor(round?.player));}catch{next=bagClubs(stockBag());}
 clubs=next;
 // The picker is rebuilt only when the clubs in it change, so a turn passing
 // between golfers with the same bag leaves the chosen club alone.
 const key=JSON.stringify(Object.entries(clubs).map(([id,c])=>[id,c.label]));
 if(key===clubPicker)return;
 clubPicker=key;
 const was=$('club').value,options=Object.entries(clubs).map(([id,c])=>`<option value="${id}" data-lead="${escape(String(c.code||'').toUpperCase())}" data-right="${c.code==='PT'?'':Math.round(c.carry)}">${escape(c.label)}</option>`).join('');
 $('club').innerHTML=options;$('monClub').innerHTML=options;
 $('club').value=clubs[was]?was:Object.keys(clubs)[0];$('monClub').value=$('club').value;
}
// ONCE: the distances that used to be one set for the whole device become the
// bag of every golfer who has none yet, then stop being a setting. They lived in
// the round slot's settings, which is what `settings` holds at boot.
function adoptDeviceBag(){
 if(!settings.clubYardages||!profiles)return;
 adoptDistances(profiles,settings.clubYardages);storeProfiles(profiles);delete settings.clubYardages;
}
// Every persisted or exported round carries both versions. The schema version
// drives silent migration; the generator version is what tells a later build
// that rebuilding this seed will not reproduce the ground it was played on.
// `save()` fires on course load and after every shot, so it fires while the lab
// and the range are open too -- and those replace `settings` wholesale. Writing
// that to disk persisted `range: true`, and after a reload EVERY world built
// from it was a driving range, the course studio included. A range is not a
// course and is never what a save should record, so the stored copy is the one
// taken on the way in.
function saveRecord(){return {version:2,schema:SCHEMA_VERSION,generator:round.endless?GENERATOR_VERSION:generatorFor(savedCourse??settings),settings:round.endless?{...DEFAULT_COURSE,seed:settings.seed||'EVERGREEN',...playScope(settings)}:courseOnly(savedCourse??settings),round:round.toJSON(),camera:flight?.replay?flight.camera:roundCamera(),shots:roundShots()};}
// The generator version belongs in this key, so a build whose generator changed
// rebuilds the world even when every setting and the seed are identical. Shared
// with the menu backdrop, which needs to build its world under the key
// loadCourse will later look for -- otherwise the cache misses and the hole you
// were looking at is thrown away and grown again.
// `range` is deliberately in the key and `rangeGreen` deliberately is not: the
 // range is a different world from a course, but moving its green is four floats
 // in the cup atlas and must not throw the landscape away.
// The range's greens are in it too (16 October 2026): a green with a slope set
// up is shaped into the ground, so changing one is a different world, and the
// centre green's distance joins the key only while it is shaped -- a flat one
// still slides without a rebuild. A cup's place is never in it: recutting one
// changes no ground.
const rangeKey=s=>{if(!s.range)return '';const c=centreSetup(s),q=shortSetup(s),k=g=>[g.slope,g.tilt,g.contour,g.seed];return JSON.stringify(['range',k(c),k(q),shapes(c)?rangeGreenYards(s):null]);};
// The ROUND'S SEASON is in it too (schema 50: it left the generation keys
// with `SETTINGS`): the trees, their bloom and the grass are built for a
// season, so a world cached from an autumn round is not a summer round's.
const worldKeyFor=s=>JSON.stringify([generatorFor(s),rangeKey(s),s.built??null,s.builtPins??null,roundSeason(s.season),...generationKeys().map(k=>s[k])]);
// Settling `settings` into the exact shape the world is keyed on.
//
// Pulled out of loadCourse so `prepareWorld` can key on the same thing without a
// second copy of these rules -- the world cache misses silently if the two ever
// disagree, and a different course appears than the one that was chosen.
// SAFE TO RUN TWICE: after the first pass `settings.holes` equals `round.holes`,
// so the yardage rescale on the line below stops applying. prepareWorld calls
// this and then loadCourse calls it again on the way through.
function settleSettings(){
 settings.style='cartoon';settings.turf=conditionsNow();
 // A built course is only ever the course a round was started on (buildRoundOn,
 // a resumed round); the range, an endless run and the studio grow their own.
 if(settings.built&&(settings.range||round.endless||appMode==='studio'))settings.built=null;
 // Its cups are the round's (built-world.js placeBuiltPins), so a new round on
 // it is a new world.
 if(settings.built)settings.builtPins=round.pinSeed;else delete settings.builtPins;
 if(!settings.range&&!round.endless&&settings.holes&&settings.holes!==round.holes&&settings.courseYards)settings.courseYards*=round.holes/settings.holes;
 // No tee toggles: all three sets are always built and the playing tee is a round
 // setting. Re-adding them here would reinstate the keys migration just removed.
 // The range is one hand-built hole and is never rescaled to a round's length:
 // the whole point of it is that it is the same 500 yards every visit.
 settings=settings.range?{...RANGE_SETTINGS,...settings,range:true,holes:1}
  :round.endless?{...DEFAULT_COURSE,...settings,holes:1}
  :{...DEFAULT_COURSE,...settings,courseYards:settings.courseYards||round.holes*360,holes:round.holes===18?18:9};
 return worldKeyFor(settings);
}
// Build the world for wherever the round is about to be, yielding to the browser
// as it goes, and leave it in the cache `loadCourse` reads. loadCourse stays
// synchronous: by the time it runs the world it wants is already there, so its
// own generate branch is a no-op. Skipping this entirely -- the studio's
// regenerate, say -- just means loadCourse builds it the old blocking way.
async function prepareWorld(onProgress){
 const key=settleSettings();
 if(world&&key===worldKey)return;
 lastShot=null;priorShot=null;
 world=await generateProgressively(settings,onProgress);
 worldKey=key;
}
// WHICH HOLE OF THE BUILT WORLD a round's hole is drawn from. An endless run
// grows one hole at a time, so its world holds exactly one -- index 0 -- whatever
// hole number the player has reached. Asking the renderer for `round.hole` there
// asks for a hole that does not exist: Replay on endless hole 2 did exactly that,
// threw on every frame after and left the round unplayable (6 October).
const worldHole=n=>round.endless?0:n;
function loadCourse(){
 stopTour();endIntro('load',false);cancelAdvance();endHoleSummary();resetTrails();resetMapNav();view.clearShotHistory?.();if(round.hole===0&&!round.teePlaced){lastShot=null;priorShot=null;}
 const key=settleSettings();
 if(!world||key!==worldKey){lastShot=null;priorShot=null;world=worldNow(settings);worldKey=key;}
 // THE SCENE'S WIND IS THE ROUND'S (piece 2, step C6, build step 2): the
 // world's key holds no wind since schema 49, so the view is handed the
 // round's own (renderer.js `setWind`: the sway, the flag, the clouds, the
 // rain's slant and the water follow it, the shore's lee rewritten). Every
 // start goes through here (a round, a resume, a guest, the studio, the
 // range, each hole), behind the loading cover: the cloud banks' drift
 // jumps when it changes.
 view.setWind(windOf(settings));
 // THE SKY BY THE HOLE (C5f): a round that can rain builds its rain behind
 // this load (`rainAhead`, read when the course is built); a Settled round,
 // the range and a practice challenge build none, as before.
 view.rainAhead=roundRainsNow();
 if(view.world!==world||view.style!==settings.style){view.build(world,settings.style,worldHole(round.hole));}else view.setHole(worldHole(round.hole));
 // The marks go when the group leaves the hole (a new round or hole; the
 // range has none) and are drawn again either way: a build drops the meshes.
 shotMarks.at(rangeMode?null:marksHole());drawMarks();
 // Every computer golfer in the group made now, under the loading screen:
 // making one (its bag's carries, flown) is 110-135 ms on the owner's PC,
 // which at its first turn was the round's longest frame (18 November 2026).
 // Kept once made, so a later load costs nothing.
 if(!rangeMode)round.players.forEach((p,i)=>{if(isComputer(p))cpuGolferFor(i);});
 // An endless run grows one hole at a time, so the world it just built holds
 // exactly one whichever hole number the player has reached.
 const holeIndex=worldHole(round.hole);
 course=world.holes[holeIndex];
 // The hole's tree crowns for the leaves (physics.js `warmLeaves`), found now
 // rather than at the first strike: about 24 ms on a Redwood Coast course.
 if(!rangeMode)warmLeaves(course);
 // What the hole was worth is recorded now, because the landscape behind it is
 // thrown away the moment the next one grows and the scorecard still needs par.
 round.pars[round.hole]=holePar(course);
 // The par 3 tees' markers (renderer.js `setShortTees`): drawn only when the round has them on.
 view.setShortTees?.(world,shortOn(course,round));
 // The hole's sky, set here at the hole's start and nowhere else (TODO's
 // "Traps owed by C5 and C6": a change of cover retakes every pond's sky
 // picture, so it may only change behind a hole's start).
 view.weather=skyForHole();
 round.placeTee(playTees(course));view.setPutting(round.putting);latest=null;showStandingResult();setUpTurn();if(activeRival())view.setShotHistory?.(visibleTrails());updateExplorer();requestAnimationFrame(updateExplorer);save();
}
function updateExplorer(){
 const free=view.config.mode==='free';$('world').dataset.artDirection=settings.style;$('map').setAttribute('aria-label',free||view.config.mode==='overview'?'Whole course map; click to fly':'Hole map; click to aim');$('world').classList.toggle('exploring',free);$('rhFly')?.setAttribute('aria-pressed',String(free));$('exploreBar').hidden=!free;
 setText($('exploreTitle'),tour?'HOLE FLYOVER':'FREE FLIGHT');
 $('mapTitle').textContent=round.endless?`HOLE ${round.hole+1} OVERVIEW`:['free','overview'].includes(view.config.mode)?`${world.holes.length} HOLE COURSE`:`HOLE ${(flight?.replay?view.course.hole:round.hole)+1} OVERVIEW`;
 // The title says when the map is not showing the whole thing. Without it a
 // zoomed map that was left zoomed reads as a generation bug -- half a hole.
 // The same applies doubly to the green frame: twenty yards of putting surface
 // under the heading "HOLE 04 OVERVIEW" reads as the map having lost the hole.
 if(onGreen())$('mapTitle').textContent='GREEN · CONTOURS';
 {const z=$('map')?.mapNav?.zoom??1;
  if(z>1.02)$('mapTitle').textContent+=` · ${z.toFixed(1)}×`;}
 $('exploreHole').innerHTML=world.holes.map(h=>`<option value="${h.hole}">Hole ${h.hole+1} · Par ${holePar(h)}</option>`).join('');$('exploreHole').value=round.hole;$('exploreHole').__dd?.refresh();
  drawMap($('map'),flight?.replay?view.course:course,flight?.replay?lastShot.shot.origin:round.position,round.candidates,['free','overview'].includes(view.config.mode),view.camera.position,flight||dropState||computerUp()?null:aimPoint,view.elapsed,!!round?.shortTees);
}

function distance(){return Math.hypot(round.position.x-course.pin.x,round.position.z-course.pin.z);}
// MIXED GROUPS (Phase 3, 14 October 2026): the Armed switch is the golfer's
// choice for the DEVICE (`armSwitch`); `armed` -- what everything else reads --
// is whether THIS turn plays off the monitor: switched on, connected, and the
// golfer up plays with the monitor (game.js `playsWith`). A golfer set to the
// Swing Meter gets the meter on their turn, with the monitor window down to its
// strip, and a ball hit into the monitor then is refused as unarmed. With no
// golfer set to the meter, `armed` is the switch, exactly as before.
function syncArmed(){
 const was=armed;
 armed=armSwitch&&monitorConnected&&playsWith(round?.player)==='monitor'&&seatHere(round?.active);
 if(was!==armed&&armed)cancelSwing();
 return was!==armed;
}
// How near the ball comes before the pin is lifted: about a second of a
// putt's last roll, and the lift (renderer damp 14) is all but done in a
// fifth of one. PLACED.
const PIN_ATTEND_M=3;
// A HANDICAP ROUND's strokes (net.js), worked out once the course is known
// and again after the group changes: each golfer's index -- the sim
// handicap's, else the one they typed (Q8), a computer golfer's its rating --
// on this course's holes from the round's tee, by the format's allowance.
function ensureNet(){
 if(!round.handicaps||!world?.holes?.length||round.endless)return;
 if(round.net&&round.net.strokes.length===round.players.length&&round.net.strokes.every(r=>r.length))return;
 // (With the par 3 tees on, each hole's par 3 and the yards from its par 3 place: short-tees.js.)
 const holes=world.holes.slice(0,round.holes).map(h=>{const t=playTees(h)?.[teeFor(round.tee,Object.keys(h.tees||{}))];return {par:holePar(h),yards:Math.round(t?.yards||h.length/YARD||0)};});
 // An online guest's index is the one their own device worked out and
 // brought with them (online/protocol.js cleanGolfer): the host has no
 // profile of theirs to read it from.
 const players=round.players.map(p=>{if(isComputer(p))return {index:p.cpu.handicap,team:p.team};if(p.online){const g=online?.role==='host'?online.session.members.get(p.online)?.golfer:null;return {index:Number.isFinite(g?.index)?g.index:null,team:p.team};}const q=profileOf(p);return {index:q?playingIndex(q,profileSummary(q).handicap?.index):null,team:p.team};});
 round.setNet(roundStrokes({mode:round.mode,players,holes}));
}
// ADAPTIVE COMPUTER GOLFERS (src/ai/adapt.js): at the start of each hole, an
// Adaptive opponent's handicap moves toward a close game, by the form of the
// person in the group (the first golfer with a profile) against their own
// handicap. Never mid-hole; the round saves its new handicap, so a reload
// keeps it.
let adaptedAt='';
function adaptOpponents(){
 const key=`${round.uid}:${round.hole}`;if(adaptedAt===key||round.endless)return;adaptedAt=key;
 const seats=round.players.map((p,i)=>i).filter(i=>round.players[i].cpu?.level==='adaptive');if(!seats.length)return;
 const me=round.players.findIndex(p=>!isComputer(p)&&profileOf(p));if(me<0)return;
 const prof=profileOf(round.players[me]),idx=playingIndex(prof,profileSummary(prof).handicap?.index);
 const holes=(world?.holes||[]).slice(0,round.holes).map(h=>({par:holePar(h),yards:Math.round(playTees(h)?.[teeFor(round.tee,Object.keys(h.tees||{}))]?.yards||0)}));
 if(!holes.length)return;
 const f=adaptForm({card:round.cards[me].slice(0,round.hole),holes:holes.slice(0,round.hole),index:idx});
 for(const i of seats){const c=round.players[i].cpu;c.handicap=adaptHandicap({base:c.base??c.handicap,now:c.handicap,personForm:f,holes:round.holes});}
}
function setUpTurn(){
 if(rangeMode&&course?.greens&&!challenge){setUpRangeTurn(true);return;}
 // A tour event's field is made ready before the first shot (ensureEvent
 // calls setUpTurn again when it is).
 if(ensureEvent())return;
 drawEventTicker();
 ensureNet();
 if(!round.teePlaced||round.strokes.every(s=>!s))adaptOpponents();
 syncArmed();
 // A missed putt: the pin goes back in for the next one.
 if(!round.holeComplete)view.lowerFlag?.();
 // A TEAM SELECTION IS NOT A TURN. Nobody is up until a ball has been chosen, so
 // setting a club, a power and an aim line for `round.position` here would offer
 // a shot from a lie the team may be about to abandon. This is also the path a
 // reload takes back into a half-made selection.
 if(round.relief){beginRelief();return;}
 endRelief();
 if(round.scrambleSelection){beginPick();return;}
 endPick();
 aimRange=null;const p=round.position;shotShape={...DEFAULT_SHAPE};cancelSwing();rangePlaced=aimTurned=false;
 syncClubs();
 const d=distance()/YARD;
 // PUTTER ONLY ON THE PUTTING SURFACE. `localSurface` returns 'green'
 // exactly when `greenDistance <= 0`, so this IS the strict "touching the
 // green" test. The `d<18` that used to sit beside it handed you a putter
 // from eighteen yards out in the fringe, off a bank, out of a greenside
 // bunker -- anywhere at all, so long as it was close.
 $('club').value=course.surface(p.x,p.z)==='green'?'putter':Object.entries(clubs).filter(([id])=>id!=='putter').sort((a,b)=>Math.abs(a[1].carry-d)-Math.abs(b[1].carry-d))[0][0];
 // A challenge asks for its own club, or the one for what it aims at.
 if(challenge)challengeClub();
 defaultAim();
 // The slope grid takes this shot's frame now, from the aim it starts with, and
 // keeps it while the player aims (GolfView.setReadingHeading).
 view.setBall(p);updateAim();view.setReadingHeading(p,aim);view.setCamera(p,aim);updateHUD();sendPlayer();
 flashTurn();
 // Online, a computer golfer is the host's to play; a guest watches it.
 if(isComputer(round.player)&&online?.role!=='guest')planComputerTurn();
 showCaddie();
}
// The caddie's hint for the golfer up (caddie.js): the club and where to aim
// it, never chosen for them. Gone the moment the shot is struck.
// Worked out over the next few frames (`stepPlan`): it shows once it is
// ready, and not at all if the shot is struck first.
let caddieTurn='';
function showCaddie(){
 let el=$('caddieLine');
 const p=round?.player,on=caddieMode==='on'||(caddieMode==='auto'&&playsWith(p)==='meter');
 const hide=()=>{if(el)el.hidden=true;};
 hide();caddieTurn='';
 if(!on||!p||isComputer(p)||!seatHere(round.active)||rangeMode||challenge||round.holeComplete||round.relief||round.scrambleSelection||!course)return;
 const q=profileOf(p),turn=caddieTurn=`${round.uid}:${round.hole}:${round.active}:${round.strokes?.[round.active]??0}`,hole=course;
 // With weather on, the stroke's wind (step C5e); steady, the caddie reads the course's as it always did.
 let it;try{it=suggestSteps({hole,from:{...round.position},bag:bagFor(p),handicap:q?playingIndex(q,profileSummary(q).handicap?.index)??20:20,settings,...(weatherHere()?{wind:windAt()}:{})});}catch{return;}
 stepPlan(it,()=>caddieTurn===turn&&course===hole&&!flight,s=>{
  if(!s)return;
  el=$('caddieLine');
  if(!el){el=document.createElement('div');el.id='caddieLine';el.className='caddie-line';el.setAttribute('role','note');$('world')?.append(el);}
  el.textContent=`CADDIE · ${s.line}`;el.hidden=false;
 });
}
// A PLAN IN STEPS (src/ai/golfer.js `planSteps`): about 4 ms of it a frame,
// one flight of the ball at least, so a computer golfer's thinking or the
// caddie's never holds a frame longer than a person's own swing does (it
// used to run whole: up to 36 ms on the owner's PC, about three times that
// on a phone, 18 November 2026; RESEARCH *Frame rate with computer
// golfers*). Dropped, unfinished, once `alive()` says the moment has passed;
// `done(answer)` when it is ready, `done(null, error)` if it threw.
function stepPlan(it,alive,done){
 const step=()=>{
  if(!alive())return;
  const t0=performance.now();let r;
  try{do r=it.next();while(!r.done&&performance.now()-t0<4);}catch(e){done(null,e);return;}
  if(r.done)done(r.value);else requestAnimationFrame(step);
 };
 requestAnimationFrame(step);
}

// A COMPUTER GOLFER'S TURN (the fairway-tour goal; SPEC section 2). It plans
// its shot (src/ai/golfer.js), shows it -- the club in the picker, the aim
// line where it is aiming, the turn card with the club and yards -- waits
// its pre-shot moment, and swings: the launch goes through takeShot exactly
// as a Swing Meter swing does, so the flight, cameras, card and save are a
// person's. Its shot is keyed by round, hole, seat and stroke, so a reload
// or a mulligan plays the same shot again.
function cpuGolferFor(seat){
 const p=round.players[seat],key=`${round.uid}:${seat}:${p.cpu.id}:${p.cpu.handicap}`;
 if(!cpuGolfers.has(key)){if(cpuGolfers.size>16)cpuGolfers.clear();cpuGolfers.set(key,computerGolfer({handicap:p.cpu.handicap,traits:p.cpu.traits,seed:`${round.uid}:${seat}:${p.cpu.id}`,settings,name:p.name}));}
 return cpuGolfers.get(key);
}
// Nothing a person must see first: a panel, the relief or pick bars, a
// hole-out banner, the lab, a flight, a challenge, a hole's introduction (a
// person's skip releases it; afterIntro asks it again).
const cpuMayPlay=()=>!graphicsDown&&!intro.busy()&&appMode==='play'&&!rangeMode&&!challenge&&!flight&&!dropState&&!panel&&!round.holeComplete&&!round.finished&&!round.scrambleSelection&&$('versionNotice').hidden&&$('generating')?.hidden!==false&&view.config.mode!=='free';
function cancelComputerTurn(){clearTimeout(cpuTimer);cpuTimer=0;cpuTurnKey='';}
function planComputerTurn(tries=0){
 cancelComputerTurn();
 const seat=round.active,key=`${round.uid}:${round.hole}:${seat}:${round.strokes?.[seat]??0}`;
 cpuTurnKey=key;
 cpuTimer=setTimeout(()=>{
  if(cpuTurnKey!==key||!isComputer(round.player)||round.active!==seat)return;
  // Something is open (a banner, a panel): try again shortly.
  if(!cpuMayPlay()||(!$('holeOut').hidden&&!$('holeOut').classList.contains('leaving'))){if(tries<400)planComputerTurn(tries+1);return;}
  // Five over par: it picks up and drops by the green (ai/play.js
  // shouldPickUp), so a hole always ends; then it putts out from there.
  if(shouldPickUp(round,course,seat)){try{const spot=pickUpSpot(course);round.simDrop(spot);toast(`${round.player.name} picks up and drops by the green.`);save();updateHUD();setUpTurn();}catch(e){console.warn('computer golfer pick-up:',e.message);}return;}
  const g=cpuGolferFor(seat),from={...round.position},hole=course;
  // With weather on, the stroke's wind for its plan (step C5e) and the hole's
  // green (a wet one putts slower: its putt read and pace); steady, the golfer
  // reads the course's wind and its own turf as it always did.
  let it;try{it=g.shotSteps({hole,from,key:shotKey(round,seat,round.uid),fly:false,...(weatherHere()?{wind:windAt(),turf:holeTurf()}:{})});}catch(e){console.warn('computer golfer:',e.message);toast(`${round.player.name} could not play that shot.`);return;}
  // Thought over the next few frames (stepPlan), then shown and swung.
  stepPlan(it,()=>cpuTurnKey===key&&round.active===seat&&course===hole&&isComputer(round.player),(s,e)=>{
  if(!s){console.warn('computer golfer:',e?.message);toast(`${round.player.name} could not play that shot.`);return;}
  if(clubs[s.club])$('club').value=s.club;
  aim=s.aim;aimPoint=null;aimRange=null;updateAim();view.setCamera(round.position,aim);
  cpuCard(s);updateHUD();
  const flown=preflyComputerShot(s,key);
  cpuTimer=setTimeout(()=>{
   if(cpuTurnKey!==key||round.active!==seat||!cpuMayPlay())return;
   if(clubs[s.club])$('club').value=s.club;aim=s.aim;
   const toPin=Math.hypot(course.pin.x-from.x,course.pin.z-from.z),how=showShot(cpuWatch,{putt:s.kind==='putter',toPinMetres:toPin});
   cpuShooting={seat,from,before:toPin,putt:s.kind==='putter',key:shotKey(round,seat,round.uid)};
   endIntro('shot');
   const ok=takeShot(null,{shot:s.launch,before:s.before,cpu:true,flown});
   if(!ok){cpuShooting=null;return;}
   if(flight){flight.rate=how==='quick'?3:1;if(how==='skip')finishShot();}
  },PRESHOT_MS[cpuWatch]??1000);
  });
 },tries?250:450);
}
let cpuShooting=null;
// The turn card for a computer golfer: who, the club, the yards to the hole.
function cpuCard(s){
 const el=$('turnFlash');if(!el||menuBackdrop)return;
 const i=round.active,p=round.player,c=clubs[s.club],yd=Math.round(Math.hypot(course.pin.x-round.position.x,course.pin.z-round.position.z)/YARD);
 const {rel,played}=toPar(i),score=played?parText(rel):'E',tint=parTint(rel,played),shot=(round.strokes?.[i]||0)+1;
 el.innerHTML=`<small>${escape(p.cpu.nation?`${p.cpu.nation} · `:'')}HCP ${escape(String(p.cpu.handicap))}${p.cpu.level==='adaptive'?' · ADAPTIVE':''}</small><div class="turn-flash-row">${golferMark(i)}<strong>${escape(p.name)}</strong><b${tint?` style="background:${tint}"`:''}>${escape(score)}</b><span>Shot ${scoreText(shot)}</span></div>`
  +`<div class="turn-flash-cpu">${escape(c?.label||s.club)} · ${yd} yd to the hole</div>`;
 lastTurn=round.players.length>1?`${round.uid}:${round.hole}:${i}`:`${round.uid}:${round.hole}`;
 el.hidden=true;void el.offsetWidth;el.hidden=false;
 clearTimeout(flashTurn.timer);flashTurn.timer=setTimeout(()=>{el.hidden=true;},(PRESHOT_MS[cpuWatch]??1000)+500);
}
// After a computer golfer's ball comes to rest: tell the golfer where (so a
// shot that went nowhere is noticed) and, now and then, a word.
function afterComputerShot(result){
 const s=cpuShooting;cpuShooting=null;if(!s)return;
 const g=cpuGolferFor(s.seat);g.landed?.(course,s.from,result.end,result.hazard||null);
 const after=Math.hypot(course.pin.x-result.end.x,course.pin.z-result.end.z);
 const toEnd=(result.end.x-s.from.x)*(course.pin.x-s.from.x)+(result.end.z-s.from.z)*(course.pin.z-s.from.z);
 const say=reaction({holed:!!result.holed,lipped:!!result.lipped,hazard:result.hazard,putt:s.putt,before:s.before,after,short:toEnd<s.before*s.before},s.key);
 // A beat after the ball stops, as a golfer reacts: and not in the landing's
 // own frame, which the message's layout made the round's longest on a
 // phone (about 100 ms more, 18 November 2026; RESEARCH *Frame rate with
 // computer golfers*).
 const who=round.players[s.seat]?.name,uid=round.uid;
 if(say)setTimeout(()=>{if(round.uid===uid&&appMode==='play')toast(`${who}: “${say}”`);},900);
}
// A computer team's scramble pick and a computer golfer's relief are chosen
// for them, by the strokes each choice leaves (src/ai/strokes.js).
function computerChoosesRelief(){
 const r=round.relief;if(!r||!isComputer(round.players[r.player])||online?.role==='guest')return false;
 const g=cpuGolferFor(r.player),best=g.relief(course,reliefList);if(!best)return false;
 setTimeout(()=>{if(round.relief===r)takeReliefOption(reliefList.find(o=>o.id===best.id)||best,`${round.players[r.player].name}: ${best.label}, ${best.penalty} penalty stroke${best.penalty===1?'':'s'}.`);},700);
 return true;
}
function computerPicks(){
 if(!round.scrambleSelection||!round.candidates.length||online?.role==='guest')return false;
 const team=round.players[round.candidates[0].player]?.team,members=round.players.filter(p=>p.team===team);
 if(!members.length||!members.every(isComputer))return false;
 const hcp=Math.min(...members.map(p=>p.cpu.handicap)),list=pickList();
 const cost=c=>(c.penalty||0)+(c.holed?0:strokesFor(hcp,course.surface(c.position.x,c.position.z),c.distance));
 let best=0;list.forEach((c,i)=>{if(cost(c)<cost(list[best]))best=i;});
 setTimeout(()=>{if(!round.scrambleSelection)return;pickIndex=best;try{const carded=cardedSeats();round.chooseScramble(pickIndex,course.pin);announceHoleOut(carded);afterSelection();}catch(e){toast(e.message);}},900);
 return true;
}

// ONLINE PLAY (19 November 2026; src/online/, docs/studies PLAN.md, RESEARCH
// *Online play*). A room is a code; the relay passes sealed messages between
// the machines in it. THE HOST'S GAME IS THE REFEREE: it plays the round as
// any round, a guest's golfer being a seat (`online`, game.js) whose shots
// come as messages and go through takeShot like a computer golfer's. Every
// ball struck is sent to the guests (`flown`), and the round after every
// change (`state`, from save()). A GUEST'S GAME flies each shot from the same
// numbers, then takes the host's round in place of its own (onlineApply), in
// order (session.js Follower). `var`, as the boot reads `online` before this
// line has run (save(), seatHere).
var online=null,onlineShotDone=false,onlineShotEvent=null,onlineSendQueued=false;
// ONLINE_GIVE_UP_MS: a guest whose host has been gone this long, or who has
// been off the relay this long, is offered to leave the round (PLACED: two
// minutes, the owner's "couple of minutes" reading of 20 November 2026).
const ONLINE_KEY='fairway-online-v1',ONLINE_LOST_MS=20000;
// (A variable so smoke can shorten it: lab.onlineGiveUp.)
var ONLINE_GIVE_UP_MS=120000;
// A guest's move made while this screen is between sockets is refused here
// at once, and kept on screen to make again (20 November 2026).
const ONLINE_NOT_SENT='Not connected to the room just now. Try again when the ONLINE chip stops saying it is reconnecting.';
// THE RELAY IS BUILT IN (the owner, 20 November 2026): nobody types or sees
// its address (online/relay-address.js). A build may name another
// (FAIRWAY_RELAY); `lab.relay` points this page at a test relay until it is
// closed. The address a player could type before then, kept in this
// browser, is forgotten.
// eslint-disable-next-line no-undef
const BUILT_RELAY=(typeof __FAIRWAY_RELAY__==='string'&&__FAIRWAY_RELAY__)||RELAY;
let testRelay='';
try{localStorage.removeItem('fairway-relay-v1');}catch{}
const onlineRandom=n=>crypto.getRandomValues(new Uint8Array(n));
function relayAddress(){return testRelay||BUILT_RELAY;}
// A guest let into the room this machine is hosting now, still in it.
function onlineGuestIn(member){return online?.role==='host'&&['in','away'].includes(online.session.members.get(member)?.state);}
// Whether this machine plays a seat: everything, offline.
function seatHere(seat){return !online||online.phase!=='playing'||!round?.players?.[seat]||playsHere(round,seat,online.role==='guest'?online.member:null);}
// Who this device plays as in a room, and with what (kept for next time).
function onlinePrefs(){try{return JSON.parse(localStorage.getItem(ONLINE_KEY)||'{}')||{};}catch{return {};}}
function onlineGolfer(){
 const pref=onlinePrefs(),q=findProfile(profiles,pref.who)||mainProfile(profiles);
 const idx=q?playingIndex(q,profileSummary(q).handicap?.index):null;
 return {profile:q?.id??null,golfer:{name:(q?.name||'Golfer').slice(0,24),hand:q?.hand==='LH'?'LH':'RH',input:pref.input==='monitor'?'monitor':'meter',...(q?.tee&&isTee(q.tee)?{tee:q.tee}:{}),...(Number.isFinite(idx)?{index:idx}:{})}};
}
function onlineSheetState(){
 const pref=onlinePrefs(),everyone=profiles?[mainProfile(profiles),...profiles.profiles.filter(p=>p.id!==profiles.main)].filter(Boolean):[];
 const base={golfers:everyone.map(p=>({id:p.id,name:p.name})),who:(findProfile(profiles,pref.who)||mainProfile(profiles))?.id,input:pref.input,error:onlineError,typed:onlineTyped};
 if(!online)return {...base,stage:'start'};
 const status=online.link?.status||'connecting';
 if(online.role==='host')return {...base,stage:'host',phase:online.phase,code:online.code,status,
  knocks:online.knocks.map(k=>({...k,canPlay:onlineCanSeat(k.member)})),
  members:online.session.guests.map(m=>({member:m.member,name:m.name,state:m.state,seat:onlineSeatState(m.member),canSeat:onlineCanSeat(m.member)})),hostName:online.session.name};
 if(online.phase==='knocking')return {...base,stage:'knocking',code:online.code,status};
 const r=online.session.room;
 return {...base,stage:'guest',code:online.code,status,hostName:r?.hostName,course:r?.course,members:r?.members||[],note:online.note};
}
let onlineError='',onlineTyped='';
function renderOnline(content){
 content.innerHTML=onlineSheet(onlineSheetState());icon();
 const on=(id,f)=>{const el=$(id);if(el)el.onclick=f;};
 const keep=()=>{try{localStorage.setItem(ONLINE_KEY,JSON.stringify({who:$('onlineWho')?.value,input:$('onlineInput')?.value}));}catch{}};
 if($('onlineWho'))$('onlineWho').onchange=keep;if($('onlineInput'))$('onlineInput').onchange=keep;
 if($('onlineCode'))$('onlineCode').oninput=e=>{onlineTyped=e.target.value;};
 on('onlineHost',()=>{keep();startHosting();});
 on('onlineJoin',()=>{keep();joinRoom($('onlineCode')?.value);});
 on('onlineCopy',async()=>{const t=showRoomCode(online.code);try{await navigator.clipboard.writeText(t);toast('Room code copied.');}catch{const el=$('onlineCodeText');const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Selected: copy it with your keyboard.');}});
 content.querySelectorAll('[data-admit]').forEach(b=>b.onclick=()=>onlineAdmit(b.dataset.admit,false));
 content.querySelectorAll('[data-admit-play]').forEach(b=>b.onclick=()=>onlineAdmit(b.dataset.admitPlay,true));
 content.querySelectorAll('[data-refuse]').forEach(b=>b.onclick=()=>onlineRefuse(b.dataset.refuse));
 content.querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>onlineSeatFromNextTee(b.dataset.seat));
 content.querySelectorAll('[data-unseat]').forEach(b=>b.onclick=()=>{online.seatNext=online.seatNext.filter(m=>m!==b.dataset.unseat);drawOnline();});
 on('onlineChoose',()=>openPlayOn('weekly',0));
 on('onlineClose',()=>{onlineClose('You closed the room.');});
 on('onlineCancel',()=>{onlineClose('Stopped knocking.');});
 on('onlineLeave',()=>{onlineClose('You left the room.');});
}
// The sheet, if it is open, the knock bar and the round's chip.
function drawOnline(){if(panel==='online')renderOnline($('drawerContent'));drawKnockBar();drawOnlineChip();}
// A knock answered. `play`: let in mid-round and seated from the next tee
// (otherwise someone let in during a round watches).
function onlineAdmit(member,play){
 online.session.admit(member);online.knocks=online.knocks.filter(k=>k.member!==member);
 if(play)onlineSeatFromNextTee(member);
 else if(online.phase==='playing'){const g=online.session.members.get(member);if(g?.state==='in')toast(`${g.name} is watching. Menu → Online room seats them from the next tee.`);}
 drawOnline();
}
function onlineRefuse(member){online.session.refuse(member);online.knocks=online.knocks.filter(k=>k.member!==member);drawOnline();}
// DROPPING IN AND WATCHING (the owner, 20 November 2026; online/referee.js
// seatsAtNextTee). Mid-round, a guest is playing, seated from the next tee,
// or watching; the host seats a watcher, and the group takes them at the
// next tee (onlineSeatNow, from advanceHole). `online.former`: who left a
// golfer this round, so coming back gives it back to them.
function onlineSeatState(member){
 if(online?.role!=='host'||online.phase!=='playing')return null;
 if(round?.players?.some(p=>p.online===member))return 'playing';
 return online.seatNext.includes(member)?'next':'watching';
}
function onlineCanSeat(member){return online?.role==='host'&&online.phase==='playing'&&!!round&&!round.finished&&canSeat(round.players,online.seatNext,member,{former:online.former});}
function onlineSeatFromNextTee(member){
 if(!onlineCanSeat(member))return;
 online.seatNext.push(member);
 toast(`${online.session.members.get(member)?.name||'They'} plays from the next tee.`);
 drawOnline();
}
function onlineSeatNow(){
 if(online?.role!=='host'||online.phase!=='playing'||!online.seatNext.length)return;
 const {players,left}=seatsAtNextTee(round.players,online.seatNext,{members:online.session.members,former:online.former});
 online.seatNext=[];
 const was=new Set(round.players.map(p=>p.online).filter(Boolean));
 try{round.setPlayers(players,playTees(course));}catch(e){toast(e.message);return;}
 const joined=round.players.filter(p=>p.online&&!was.has(p.online));
 for(const p of joined)online.former.delete(p.online);
 if(joined.length)toast(`${joined.map(p=>p.name).join(' and ')} ${joined.length>1?'join':'joins'} the group.`);
 for(const m of left)toast(`No seat for ${online.session.members.get(m)?.name||'a watcher'}: four golfers is the most.`);
}
// SOMEONE KNOCKING, WHEREVER THE HOST IS (the Play sheet while choosing the
// course, the menu): their name with Let in and Turn away, over everything,
// so the host need not leave what they are doing to answer. The Online
// sheet lists knocks itself.
function drawKnockBar(){
 let el=$('onlineKnock');
 const k=online?.role==='host'&&panel!=='online'?online.knocks?.[0]:null;
 // A GUEST LOST MID-ROUND (a closed tab, a phone that died): the round waits
 // for them, and the host may play on without them -- their ball becomes the
 // host's to play or take out (onlineGuestGone). Asked once per loss.
 const lost=!k&&online?.role==='host'&&online.phase==='playing'?online.session.guests.find(g=>g.state==='away'&&Date.now()-(g.awaySince||0)>=ONLINE_LOST_MS&&!online.waiting?.has(g.member)&&round?.players?.some(p=>p.online===g.member)):null;
 // A GUEST WHOSE HOST HAS NOT COME BACK, or who cannot reach the room (20
 // November 2026): after ONLINE_GIVE_UP_MS they are offered to leave rather
 // than wait for ever, or to keep waiting (asked again as long again on).
 const since=t=>t&&Date.now()-t>=ONLINE_GIVE_UP_MS;
 const gone=!k&&!lost&&online?.role==='guest'&&online.phase==='playing'&&appMode==='play'
  ?(online.hostAway&&since(online.hostAwaySince)?'host':since(online.downSince)?'self':null):null;
 if(!k&&!lost&&!gone){if(el)el.hidden=true;return;}
 if(!el){el=document.createElement('div');el.id='onlineKnock';el.className='online-knock';el.setAttribute('role','alertdialog');document.body.append(el);}
 if(gone){
  const host=online.session.room?.hostName||'The host';
  el.setAttribute('aria-label',gone==='host'?'The host has not come back':'This screen cannot reach the room');
  el.innerHTML=`<span>${gone==='host'?`<b>${escape(host)}</b> has not come back`:'This screen cannot reach the room'}</span><button class="primary" data-giveup>Leave the round</button><button class="secondary" data-wait>Keep waiting</button>`;
  el.querySelector('[data-giveup]').onclick=()=>onlineGiveUp();
  el.querySelector('[data-wait]').onclick=()=>{if(gone==='host')online.hostAwaySince=Date.now();else online.downSince=Date.now();setTimeout(()=>{if(online)drawOnline();},ONLINE_GIVE_UP_MS+50);drawOnline();};
  el.hidden=false;return;
 }
 if(lost){
  el.setAttribute('aria-label','A player lost their connection');
  el.innerHTML=`<span><b>${escape(lost.name)}</b> has lost their connection</span><button class="primary" data-playon>Play on without them</button><button class="secondary" data-wait>Wait</button>`;
  el.querySelector('[data-playon]').onclick=()=>{const w=online.session.drop(lost.member);if(w)onlineGuestGone(w);drawOnline();onlineCardCheck();};
  el.querySelector('[data-wait]').onclick=()=>{(online.waiting||=new Set()).add(lost.member);drawOnline();};
  el.hidden=false;return;
 }
 el.setAttribute('aria-label','Someone is knocking');
 // Mid-round, someone let in watches, or (a seat free, or their own golfer
 // waiting for them) plays from the next tee.
 const mid=online.phase==='playing',play=mid&&onlineCanSeat(k.member);
 el.innerHTML=`<span><b>${escape(k.name)}</b> is knocking${online.knocks.length>1?` <small>(and ${online.knocks.length-1} more)</small>`:''}</span>${play?`<button class="primary" data-admit-play="${escape(k.member)}">Let in to play</button>`:''}<button class="${play?'secondary':'primary'}" data-admit="${escape(k.member)}">${mid?'Let in to watch':'Let in'}</button><button class="secondary" data-refuse="${escape(k.member)}">Turn away</button>`;
 el.querySelector('[data-admit]').onclick=()=>onlineAdmit(k.member,false);
 el.querySelector('[data-admit-play]')?.addEventListener('click',()=>onlineAdmit(k.member,true));
 el.querySelector('[data-refuse]').onclick=()=>onlineRefuse(k.member);
 el.hidden=false;
}
// Every guest let in, seated in a group being set up (`start` rows, as
// groupEditor takes them), as far as four golfers go.
function seatGuests(start){
 if(online?.role!=='host'||online.phase!=='lobby')return start;
 for(const g of online.session.guests){
  if(start.length>=4||start.some(p=>p.online===g.member))continue;
  start.push({name:g.name,team:start.length%2?'B':'A',hand:g.golfer.hand,input:g.golfer.input,...(isTee(g.golfer.tee)?{tee:g.golfer.tee}:{}),online:g.member,id:undefined});
 }
 return start;
}
// A guest let in while Play is open: their seat appears, and nothing else on
// the sheet (format, order, rules) is drawn again.
function seatGuestsNow(){
 if(panel!=='round'||!$('playerRows')||!groupDraft)return;
 groupEditor('playerRows',seatGuests(draftStart()),groupEditor.onChange);
}
// THE GROUP BEING SET UP, as groupEditor takes it back (its `start` rows), so
// Play can be drawn again without losing anyone: a computer golfer keeps its
// `cpu` record (without it the row came back as a new person by that name,
// who became a profile when the round started: TODO's *A computer golfer can
// lose its record*, fixed 20 November 2026), a guest its seat.
function draftStart(){
 return groupDraft.map(p=>({profile:p.profile,name:p.name,team:p.team,hand:p.hand,input:p.input,tee:p.tee,id:p.seat,...(p.cpu?{cpu:p.cpu}:{}),...(p.online?{online:p.online}:{})}));
}
function drawOnlineChip(){
 let el=$('onlineChip');
 if(!online||online.phase!=='playing'||appMode!=='play'){if(el)el.hidden=true;return;}
 // NO CODE ON THE ROUND SCREEN (the owner, 20 November 2026: "the join code
 // should only show in the pause menu"): the chip says online and who is
 // lost or watching; the code, and the host's way to the room, are the pause
 // list's *Online room* (drawPauseInfo).
 if(!el){el=document.createElement('div');el.id='onlineChip';el.className='online-chip';el.setAttribute('role','status');$('world')?.append(el);}
 // A lost connection worth saying is a golfer's (their turn waits) or the
 // host's; a watcher's is not.
 const st=online.link?.status,away=online.role==='host'?online.session.guests.filter(g=>g.state==='away'&&round.players.some(p=>p.online===g.member)).map(g=>g.name):online.hostAway?[online.session.room?.hostName||'The host']:[];
 const host=online.role==='host',watching=host?online.session.guests.filter(g=>g.state==='in'&&!round.players.some(p=>p.online===g.member)).length:0;
 const watcher=!host&&!round?.players?.some(p=>p.online===online.member);
 el.dataset.state=st!=='open'?'lost':away.length?'away':'ok';
 el.textContent=st==='unreachable'?'ONLINE · NO SERVICE · TRYING…':st!=='open'?'ONLINE · RECONNECTING…':away.length?`ONLINE · ${away.join(', ').toUpperCase()} LOST`:`ONLINE${watcher?' · WATCHING':''}${watching?` · ${watching} WATCHING`:''}`;
 el.hidden=false;
}
function onlineLink(code){
 const relay=relayAddress();
 if(!/^wss?:\/\//i.test(relay))throw Error('This copy of Fairway has no online service to reach.');
 const link=createLink({relay,code,random:onlineRandom});
 // How long this screen has been off the relay (a guest is offered to leave
 // after ONLINE_GIVE_UP_MS: drawKnockBar).
 link.on('status',s=>{if(online?.link===link){online.downSince=s==='open'?0:(online.downSince||Date.now());if(s!=='open')setTimeout(()=>{if(online)drawOnline();},ONLINE_GIVE_UP_MS+50);}drawOnline();});
 return link;
}
// THE NETWORK BACK, OR THE PAGE SHOWN AGAIN (a phone woken, a laptop opened):
// a connection waiting to retry tries at once, an open one is asked whether
// it is still alive (link.js `nudge`).
window.addEventListener('online',()=>online?.link?.nudge());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)online?.link?.nudge();});
function startHosting(){
 onlineError='';
 try{
  const code=newRoomCode(onlineRandom),member=memberId(onlineRandom),{golfer}=onlineGolfer(),link=onlineLink(code);
  const session=new HostSession({link,member,name:golfer.name,game:GAME_VERSION||'unstamped'});
  online={role:'host',code,member,link,session,phase:'lobby',knocks:[],seatNext:[],former:new Map()};
  // Said by the knock bar (or the sheet's list), not a toast as well.
  // Someone who left a golfer this round knocking from another tab or device
  // (a new member id): the golfer of the same name, left by someone no longer
  // in the room, is theirs to come back to.
  session.on('knock',w=>{
   if(!online.former.has(w.member))for(const [m,name] of online.former)if(name===w.name&&!['in','away'].includes(session.members.get(m)?.state)){online.former.set(w.member,name);break;}
   online.knocks=online.knocks.filter(k=>k.member!==w.member).concat([w]);drawOnline();});
  session.on('withdrawn',w=>{online.knocks=online.knocks.filter(k=>k.member!==w.member);drawOnline();});
  session.on('admitted',()=>{drawOnline();seatGuestsNow();});session.on('removed',()=>drawOnline());
  // A connection lost is offered to play on without only after 20 s
  // (PLACED): a phone's Wi-Fi blinking is back long before that.
  session.on('away',w=>{if(w.state==='gone'&&online.phase==='playing')onlineGuestGone(w);else{w.awaySince=Date.now();setTimeout(()=>{if(online)drawOnline();},ONLINE_LOST_MS+50);toast(round?.players?.some(p=>p.online===w.member)&&online.phase==='playing'?`${w.name} lost their connection. Their turn waits for them.`:`${w.name} lost their connection.`);}drawOnline();onlineCardCheck();});
  session.on('seen',()=>onlineCardCheck());
  session.on('back',w=>{online.waiting?.delete(w.member);toast(`${w.name} is back.`);drawOnline();});
  session.on('shot',onlineHostShot);session.on('relief',onlineHostRelief);session.on('pick',onlineHostPick);
 }catch(e){onlineError=e.message;online=null;}
 drawOnline();
}
function joinRoom(typed){
 onlineError='';
 const code=readRoomCode(typed);
 if(!code){onlineError='That is not a room code: check it with the host (sixteen letters and numbers).';drawOnline();return;}
 try{
  // The same member id on a reload of the same room, so the host keeps the seat.
  let member=null;try{const s=JSON.parse(sessionStorage.getItem(ONLINE_KEY)||'null');if(s?.code===code)member=s.member;}catch{}
  member||=memberId(onlineRandom);try{sessionStorage.setItem(ONLINE_KEY,JSON.stringify({code,member}));}catch{}
  const {golfer,profile}=onlineGolfer(),link=onlineLink(code);
  const session=new GuestSession({link,member,golfer,game:GAME_VERSION||'unstamped'});
  const follower=new Follower({play:onlineWatch,apply:onlineApply});
  online={role:'guest',code,member,link,session,phase:'knocking',profile,follower,landing:null};
  session.on('welcome',()=>{online.phase='lobby';toast('You are in.');drawOnline();});
  session.on('refused',why=>{onlineError=why;online=null;drawOnline();});
  session.on('room',m=>{
   if(m.phase==='lobby'&&online.phase==='playing'){online.phase='lobby';online.note='The round is over; the host is choosing the next.';toast('The host has left the round.');returnToMenu().then(()=>openPanel('online'));return;}
   drawOnline();
  });
  session.on('start',m=>{onlineGuestStart(m).catch(e=>{toast(e.message);onlineClose(e.message);});});
  // Behind the host (a ball still flying here when the next has been struck
  // there, the host having skipped to the end): this one flies three times
  // as fast.
  const hurry=()=>{if(online?.follower.behind&&flight&&!flight.replay)flight.rate=Math.max(flight.rate||1,3);};
  session.on('flown',m=>{if(online?.phase==='playing'){online.follower.heard(m);hurry();}});
  session.on('state',m=>{if(online?.phase==='playing'){online.follower.heard(m);hurry();}});
  session.on('nope',m=>onlineOwnRefused(m.why));
  session.on('end',()=>{onlineEnded('The host closed the room.');});
  session.on('host-away',()=>{online.hostAway=true;online.hostAwaySince=Date.now();setTimeout(()=>{if(online)drawOnline();},ONLINE_GIVE_UP_MS+50);toast('The host lost their connection. Waiting for them…');drawOnline();});
  session.on('host-back',()=>{online.hostAway=false;toast('The host is back.');drawOnline();});
 }catch(e){onlineError=e.message;online=null;}
 drawOnline();
}
// Closing the room (host) or leaving it (guest), from the sheet.
function onlineClose(message){
 if(!online)return;
 try{if(online.role==='host')online.session.close();else online.session.leave();}catch{}
 online=null;onlineError='';toast(message);drawOnline();
}
// Out of the round by the menu. The host's round over: the room stays, back
// in its lobby, for the next one. Mid-round the host's leaving ends the room;
// a guest's leaves the group to play on without them.
function onlineLeaveRound(){
 if(!online)return;
 if(online.role==='host'&&round.finished){online.phase='lobby';online.session.phase='lobby';online.session.record=null;online.session.sendRoom();toast('The room stays open for another round.');return;}
 onlineClose(online.role==='host'?'You closed the room: the round is over for everyone.':'You left the online round.');
}
// THE HOST CLOSED THE ROOM. Mid-round a guest is told so plainly, in a box
// over the menu, and taken there without being asked to save the round (the
// owner, 20 November 2026: "when the host leaves it asks joined players to
// save the round too ... need to tell joined players that the host left").
// The round was the host's; the guest's own holes, shots and XP are on their
// profile already (syncProfile, hole by hole). PLACED: no "play on alone"
// either -- the others' golfers would be this screen's to play.
// A guest giving up on a host who has not come back (drawKnockBar): out of the
// room and to the menu, not asked to keep the host's round, as when the host
// closes it (onlineEnded).
function onlineGiveUp(){
 if(online?.role!=='guest')return;
 try{online.session.leave();}catch{}
 online=null;drawOnline();drawOnlineChip();
 returnToMenu({ask:false}).then(()=>toast('You left the online round. Your own holes, shots and XP are kept on your profile.'));
}
function onlineEnded(message){
 if(!online)return;
 const playing=online.phase==='playing'&&appMode==='play',host=online.session.room?.hostName||'The host';
 online=null;drawOnline();drawOnlineChip();
 if(!playing){toast(message);return;}
 returnToMenu({ask:false}).then(()=>{
  const box=$('onlineEnded');if(!box)return;
  $('onlineEndedTitle').textContent=`${host} has left`;
  $('onlineEndedBody').textContent=`${host} closed the room, so this online round is over. Your own holes, shots and XP are kept on your profile.`;
  box.hidden=false;$('onlineEndedOk').onclick=()=>{box.hidden=true;};$('onlineEndedOk').focus();
 });
}
// A guest who said goodbye mid-round: their golfer is the host's to play on
// rather than a turn that waits for ever -- and theirs again from the next tee
// if they knock and are let in to play (`former`, referee.js seatsAtNextTee).
function onlineGuestGone(w){
 let seated=false;
 for(const p of round.players)if(p.online===w.member){online.former.set(w.member,p.name);delete p.online;seated=true;}
 online.seatNext=online.seatNext.filter(m=>m!==w.member);
 if(!seated){toast(`${w.name} left the room.`);drawOnline();return;}
 toast(`${w.name} left the round. Their ball is yours to play until they come back.`);
 save();
 if(!flight&&!round.holeComplete)setUpTurn();
}
// THE HOST TEES OFF.
function onlineHostStart(){
 online.phase='playing';online.session.course=settings.courseName||'';
 online.seatNext=[];online.former=new Map();
 online.session.start(saveRecord());
 // The first turn was set up while the room was still its lobby, when every
 // seat counted as this machine's: set up again, so a guest who has the
 // honour cannot be swung for here.
 if(!flight)setUpTurn();
 drawOnlineChip();
 toast('Teeing off: the round is on every screen.');
}
// THE ROUND AS IT STANDS, to every guest: once per change, however many
// saves the change made (they come in one go).
function onlineSaved(){
 if(online?.role!=='host'||online.phase!=='playing'||onlineSendQueued)return;
 onlineSendQueued=true;
 queueMicrotask(()=>{
  onlineSendQueued=false;
  if(online?.role!=='host'||online.phase!=='playing')return;
  const shot=onlineShotDone,event=onlineShotEvent;onlineShotDone=false;onlineShotEvent=null;
  online.session.state(round.toJSON(),{shot,event});
  if(round.finished)online.session.finish();
 });
}
// A ball struck on this machine: the host sends every ball (its own, a
// computer golfer's, a guest's) for the guests to fly; a guest sends its own
// to the host to be ruled on, and flies it at once.
function onlineStruck({shot,club,typed,remote}){
 if(online?.phase!=='playing')return;
 const p={seat:round.active,hole:round.hole,stroke:round.stroke,club:{kind:String(club.kind||'iron'),code:String(club.code||''),label:String(club.label||'')},shot,typed:!!typed};
 p.club.label=p.club.label.slice(0,24);p.club.code=/^[A-Z0-9]{0,4}$/.test(p.club.code)?p.club.code:'';p.club.kind=/^[a-z]{1,12}$/.test(p.club.kind)?p.club.kind:'iron';
 if(online.role==='host')online.session.flown(p);
 else if(!remote){
  const key=`${p.hole}:${p.seat}:${p.stroke}`;
  // NOT CONNECTED (between sockets): the ball comes straight back rather
  // than flying for a host that will never hear of it.
  if(!online.session.shot(p)){setTimeout(()=>onlineOwnRefused(ONLINE_NOT_SENT),0);return;}
  online.follower.ownStrike(key);
  // NO ANSWER IN TEN SECONDS (the host's connection gone, a message lost):
  // the ball comes down and the turn is the guest's again, rather than a
  // screen waiting for ever. The host takes a shot the moment it reads it.
  clearTimeout(online.ownTimer);
  online.ownTimer=setTimeout(()=>{if(online?.role==='guest'&&online.follower.own===key&&!online.follower.ownEchoed)onlineOwnRefused('The host did not answer that shot. Play it again.');},10000);
 }
}
// A GUEST'S SHOT, ruled on (online/referee.js) and played.
function onlineHostShot(m,who){
 if(online?.phase!=='playing')return;
 endIntro('shot');
 let why=appMode!=='play'?'The host is not on the course.':shotProblem(round,m,{busy:!!flight&&!flight.replay});
 if(!why){
  if(flight?.replay)finishShot();
  if(dropState)cancelDrop();
  if(view.config.mode==='free')cameraMode('player');
  if(!takeShot(null,{remote:{shot:m.shot,club:m.club,typed:m.typed,key:messageKey(round,m)}}))why='The host could not play that shot just now. Try again.';
  // A HIDDEN HOST DRAWS NO FRAMES, and a flight ends in a frame: its result is
  // known already, so it lands now and the guests are not kept waiting.
  else if(document.hidden&&flight)finishShot();
 }
 if(why)online.session.nope(who.member,why);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&online?.role==='host'&&online.phase==='playing'&&flight&&!flight.replay)finishShot();});
function onlineHostRelief(m,who){
 if(online?.phase!=='playing')return;
 const why=reliefProblem(round,m);if(why){online.session.nope(who.member,why);return;}
 const o=reliefOptions(reliefGround(),round.relief,course.pin,{outRule:round.outOfBounds,back:m.back}).find(x=>x.id===m.id);
 if(!o){online.session.nope(who.member,'That relief is not there to take.');return;}
 takeReliefOption(o,`${who.name}: ${o.label}, ${o.penalty} penalty stroke${o.penalty===1?'':'s'}.`);
}
function onlineHostPick(m,who){
 if(online?.phase!=='playing')return;
 const why=pickProblem(round,m);if(why){online.session.nope(who.member,why);return;}
 try{pickIndex=m.index;const carded=cardedSeats();round.chooseScramble(pickIndex,course.pin);announceHoleOut(carded);afterSelection();}catch(e){online.session.nope(who.member,e.message);}
}
// A GUEST BUILDS THE HOST'S ROUND, from the round as a save holds it.
async function onlineGuestStart(m){
 const d=JSON.parse(JSON.stringify(m.record)),mine=settings.clubYardages;
 validateSave(d);
 if(d.settings.built&&!await builtStore.load(d.settings.built))throw Error('This round is on a course built in the course builder that is not on this device. Ask the host for its .fairway file, open it in Saved courses, and join again.');
 const next=Round.restore(d.round,false);
 for(const p of next.players)if(p.online===online.member&&online.profile)p.profile=online.profile;
 online.follower.restart(m.seq);
 // Back after a lost connection, on the same round: no rebuild, just the round.
 if(appMode==='play'&&online.phase==='playing'&&round?.uid===next.uid){
  const was=round;round=next;online.landing=null;clearTimeout(online.ownTimer);
  if(flight&&!flight.replay){flight=null;view.trackingBall=false;view.setTrail([]);}
  // The group may have moved to another tee while this guest was away.
  if(was.hole!==next.hole){cancelAdvance();endHoleSummary();endRelief();endPick();closePanel();loadCourse();arriveAtHole();drawOnlineChip();return;}
  onlineSettle(null,true);return;}
 const build=async()=>{
  if(!online||online.role!=='guest')return;
  online.phase='playing';online.note='';
  await whileGenerating('Building the host’s course…',async report=>{
   leaveBackdrop();pendingRound=null;staleGenerator=false;
   lightsOffForRound();clockForRound();
   challenge=null;round=next;settings={...DEFAULT_COURSE,...d.settings,clubYardages:mine};shotLog={uid:next.uid,list:[]};
   applyPlaySettings();closePanel();
   await prepareWorld(report);
   loadCourse();setMode('play');
  });
  arriveAtHole();drawOnlineChip();
  // The host's forecast, the same words: the record carries the round's id,
  // weather and wind.
  showForecast();
  // Let in (or back) while the hole's card is up: their card shows too, and
  // the host's countdown, waiting for it, goes on.
  if(round.holeComplete&&!round.finished)showHoleCompletion();
  else if(!round.players.some(p=>p.online===online.member))toast(`Watching ${online.session.room?.hostName||'the host'}’s round. The host can seat you from the next tee.`);
 };
 // A guest in the studio or a round of their own is asked first, as any
 // round's start asks (startRoundOn); the host's round waits for them.
 if(appMode==='studio')return new Promise(r=>guardStudio(()=>build().then(r)));
 if(appMode==='play'&&!menuBackdrop)return new Promise(r=>guardRound(()=>build().then(r)));
 return build();
}
// A BALL STRUCK ON ANOTHER MACHINE, flown here.
function onlineWatch(f){
 if(appMode!=='play'||!course||round.hole!==f.hole){online.follower.landed();return;}
 endIntro('shot');
 if(flight?.replay)finishShot();
 if(dropState)cancelDrop();
 if(view.config.mode==='free')cameraMode('player');
 // Flown on the MESSAGE's stroke key (step C5c), the wind it was struck in.
 if(!takeShot(null,{remote:{shot:f.shot,club:f.club,typed:f.typed,key:messageKey(round,f)}})){online.follower.landed();return;}
 // A COMPUTER GOLFER'S BALL IS SHOWN AS THIS SCREEN'S OWN SHOT VIEWS SAY
 // (Golfers & rules: every shot, near the green, results only; seat.js
 // showShot), as the host's own screen shows it (planComputerTurn) -- the
 // owner, 20 November 2026: "results only" worked on the host alone.
 if(flight&&isComputer(round.players[f.seat])){
  const how=showShot(cpuWatch,{putt:f.club.kind==='putter'||f.club.code==='PT',toPinMetres:Math.hypot(course.pin.x-f.shot.origin.x,course.pin.z-f.shot.origin.z)});
  if(how==='skip')finishShot();else if(how==='quick')flight.rate=Math.max(flight.rate||1,3);
 }
}
// The host would not take this guest's own shot: the ball comes down and
// the turn is set up again from the round as the host has it.
function onlineOwnRefused(why){
 if(online?.role!=='guest')return;
 toast(why||'The host did not take that shot.');
 if(flight&&!flight.replay){flight=null;view.trackingBall=false;view.setTrail([]);}
 online.landing=null;online.follower.ownRefused();
 if(!round.holeComplete&&!round.relief&&!round.scrambleSelection)setUpTurn();
}
// THE HOST'S ROUND, TAKEN. After a ball has landed here, the rest of what
// finishShot does for a landing is done with the host's answer.
function onlineApply(s,{afterShot}){
 if(online?.role!=='guest')return;
 let next;try{next=Round.restore(s.round,false);}catch(e){console.warn('online round:',e.message);return;}
 for(const p of next.players)if(p.online===online.member&&online.profile)p.profile=online.profile;
 const was=round,landed=afterShot?online.landing:null;online.landing=null;
 round=next;
 const mine=r=>r.players.some(p=>p.online===online.member);
 if(was.uid===round.uid&&!mine(was)&&mine(round))toast('You are in the group from this tee.');
 if(was.uid!==round.uid||was.hole!==round.hole){cancelAdvance();endHoleSummary();endRelief();endPick();closePanel();loadCourse();arriveAtHole();return;}
 if(landed){
  announceHoleOut(landed.carded,{chipIn:!!landed.result.holed&&!landed.result.hazard&&landed.before.lie!=='green'&&landed.before.stroke>1});
  if(seatHere(landed.before.seat))recordProfileShot(landed.result,landed.before);
  view.aimLine.visible=true;view.trackingBall=false;viewShot=null;drawShotViews();
  if(s.event)renderResult(s.event);
 }
 onlineSettle(landed,!!landed||!was.holeComplete);
}
function onlineSettle(landed,fresh){
 // The guest's own golfer's holes, XP and history, from the host's card
 // (syncProfile pays each hole once, by its key).
 syncProfile();
 updateHUD();drawOnlineChip();
 if(round.holeComplete){if(fresh)showHoleCompletion();return;}
 if(round.scrambleSelection){beginPick();return;}
 setUpTurn();
 if(landed?.fromReview)view.flyCamera(round.position,aim,{from:landed.fromReview});
 sendPlayer();
}

// THE FAIRWAY TOUR (the fairway-tour goal; src/tour.js, src/tournament.js,
// src/ui-tour.js, src/tour-store.js). Named `fw...` here: `tour` in this file
// is the camera's flyover. One tour is active; its current event is played a
// round at a time, the person's group shot by shot in an ordinary round that
// carries `round.event` (tour.event.round), the rest of the field drawn.
let tourStore=null,tourView='hub',tourDraft=null,fieldPrep=null;
const fwStore=()=>tourStore||(tourStore=loadTours());
const fwTour=()=>activeTour(fwStore());
const fwSave=t=>{try{putTour(fwStore(),t);return true;}catch(e){toast(e.message);return false;}};
// The person: the main profile, their handicap (the sim handicap, else typed).
const fwPerson=()=>{const q=mainProfile(profiles);return {name:q?.name||'You',profile:q?.id||null,index:q?playingIndex(q,profileSummary(q).handicap?.index):null,prof:q};};
// The event this round belongs to, when it is the active tour's current one.
function eventOfRound(){
 if(!round?.event)return null;
 const [tid,eid,r]=round.event.split('.'),t=fwTour();
 return t&&t.id===tid&&t.current?.id===eid?{tour:t,ev:t.current,r:Number(r)}:null;
}
function startEventRound(){
 const t=fwTour(),ev=t?.current;if(!ev||ev.done)return;
 const r=ev.round,me=fwPerson(),prof=me.prof;
 const partners=myGroup(ev,r).filter(id=>id!==YOU).map(id=>{const g=golferOf(ev,id);return {name:g.name.slice(0,24),team:'A',hand:'RH',input:'cpu',cpu:{id,handicap:g.handicap,traits:g.traits,ball:g.ball,tracer:g.tracer,nation:g.nation,level:g.handicap}};});
 const player={name:me.name.slice(0,24),...(prof?{profile:prof.id}:{}),team:'A',hand:prof?.hand||'RH',input:prof?.input==='meter'?'meter':'monitor',...(prof?.tee?{tee:prof.tee}:{})};
 const group={players:[player,...partners],mode:ev.format,tee:prof?.tee||'blue',handicaps:!!ev.net,event:`${t.id}.${ev.id}.${r}`,outOfBounds:Round.defaultOutOfBounds,monitorLie:Round.defaultMonitorLie};
 closePanel();
 // The event's own wind, the one its field was rated in (tour.js `eventCourse`).
 startRoundOn({...ev.course.settings,holes:ev.holes},group,`${ev.name} · round ${r+1}`,roundAir('event',{course:ev.course.settings})).catch(e=>toast(e.message));
}
// GETTING THE FIELD READY: the course's holes and pars, the computer golfers'
// rating of it (kept, so a course is rated once), the hole model, net
// strokes, and this round's field drawn. The rating plays a scratch and a
// bogey golfer round the course a hole at a time between frames, behind the
// course-growing cover (about 5 s on the owner's PC; RESEARCH).
function ensureEvent(){
 const e=eventOfRound();if(!e||!world?.holes?.length)return false;
 const {tour:t,ev,r}=e;
 const tee=teeFor(round.tee,Object.keys(world.holes[0].tees||{}));
 const holes=world.holes.slice(0,ev.holes).map(h=>({par:h.par,yards:Math.round(h.tees?.[tee]?.yards||h.length/YARD||0)}));
 ev.pars=holes.map(h=>h.par);
 if(ev.model){if(!ev.scores[ev.field.find(id=>!myGroup(ev,r).includes(id))]?.[r]){drawField(ev,r);fwSave(t);}return false;}
 if(fieldPrep)return true;
 const key=ratingKey(ev.course.settings,tee),known=storedRating(key);
 const finish=rating=>{fieldPrep=null;ev.model=holeModel(holes,rating?.scores||null);setNetStrokes(ev,holes);drawField(ev,r);fwSave(t);$('generating').hidden=true;drawEventTicker();setUpTurn();};
 if(known){finish(known);return true;}
 const steps=rateCourseSteps(world.holes.slice(0,ev.holes),{tee,rounds:1,settings,seed:key});
 fieldPrep=steps;$('generatingLabel').textContent='Getting the field ready…';$('generatingTip').textContent='The computer golfers are playing the course once, so the field\'s scores fit it. A course is only rated the first time.';$('generating').hidden=false;
 const step=()=>{if(fieldPrep!==steps)return;const t0=performance.now();let s;do{s=steps.next();}while(!s.done&&performance.now()-t0<40);
  if(s.done){storeRating(key,s.value);finish(s.value);return;}
  setProgress({done:s.value});setTimeout(step,0);};
 setTimeout(step,0);
 return true;
}
// The line on the round screen (ui-tour.js tickerText): the leader, the
// person's place, the cut. Redrawn when a hole is completed, not each frame.
function drawEventTicker(){
 let el=$('eventTicker');const e=eventOfRound();
 if(!e||!e.ev.model||menuBackdrop){if(el)el.hidden=true;return;}
 if(!el){el=document.createElement('button');el.id='eventTicker';el.className='event-ticker';el.type='button';el.title='The leaderboard';el.onclick=()=>{tourView='hub';openPanel('tour');};$('world')?.append(el);}
 const thru=round.cards[0].slice(0,e.ev.holes).filter(Number.isFinite).length;
 // The person's partners are as far as they have got; the rest by tee time.
 const partnerThru=Object.fromEntries(round.players.map((p,i)=>[p.cpu?.id,round.cards[i].slice(0,e.ev.holes).filter(Number.isFinite).length]).filter(([id])=>id));
 for(const [i,p] of round.players.entries())recordCard(e.ev,i===0?YOU:p.cpu?.id||YOU,round.cards[i],e.r);
 el.textContent=tickerText(e.ev,{thru,partnerThru});el.hidden=false;
}
// A ROUND OF AN EVENT FINISHED: its cards into the event, the cut, and at the
// end the playoff (drawn: the person's playoff is not played on the course
// yet, TODO), the finish, and the season moved on. Once per round.
function finishEventRound(){
 const e=eventOfRound();if(!e||!round.finished||e.ev.round!==e.r)return;
 const {tour:t,ev,r}=e;
 round.players.forEach((p,i)=>recordCard(ev,i===0?YOU:p.cpu?.id,round.cards[i],r));
 if(!ev.model)return;
 // The round against the playing partners (Head to Head).
 const group=round.players.map((p,i)=>({id:i===0?YOU:p.cpu?.id,total:ev.format==='stableford'?pointsTotal(round.cards[i].slice(0,ev.holes),ev.pars,ev.netStrokes?.[i===0?YOU:p.cpu?.id]||[]):sumScores(round.cards[i])}));
 payTour(roundRewards(ev,r,group,{tourId:t.id,season:t.season}));
 drawField(ev,r);
 ev.round=r+1;
 if(ev.rounds>=3&&ev.round===(ev.rounds===4?2:1))makeCut(ev);
 // A person who missed the cut: the rest of the event is drawn without them.
 while(ev.round<ev.rounds&&ev.cut&&!ev.cut.made.includes(YOU)){drawField(ev,ev.round,[]);ev.round++;}
 if(ev.round>=ev.rounds){const tied=playoffFor(ev);if(tied)drawPlayoff(ev,tied);finishEvent(ev);payTour(eventRewards(ev,{tourId:t.id,season:t.season}));}
 fwSave(t);
}
// WHAT THE TOUR PAYS (src/tour-rewards.js) to the person, through the XP
// ledger (each under its own key: never twice) and the achievements, in the
// XP popup like any round's.
function payTour(r){
 const prof=fwPerson().prof;if(!prof||(!r.xp.length&&!r.achievements.length))return;
 const before=prof.xp||0,items=[];
 for(const x of r.xp)if(award(prof,x.key,x.xp)>0)items.push({label:x.why,xp:x.xp});
 payAchievements(prof,r.achievements,items);
 storeProfiles(profiles);queueXpGain(prof,items,before);
}
// SHARING A TOUR (src/tour-file.js): the tour and its built courses as one
// .fairway-tour, saved like a course file. Written a piece at a time, so a
// season of built courses never needs the whole file in memory.
async function shareTour(t){
 if(!t)return;
 try{toast('Packing the tour…');const blob=await writeTourFile(t,{builtBytes:h=>builtStore.bytes(h)});
  download(`${(t.name||'Tour').replace(/[^\w .-]+/g,'').trim().slice(0,40)||'Tour'}${TOUR_FILE_EXT}`,blob,'application/zip');
  toast(`Saved ${t.name}: ${blob.size<1e6?`${Math.max(1,Math.round(blob.size/1e3))} KB`:`${(blob.size/1e6).toFixed(1)} MB`}.`);}
 catch(e){toast(e.message);}
}
// OPENING SOMEONE'S TOUR FILE: read and checked first, then a screen says
// what it holds and the space it takes before anything is kept.
let tourImport=null;
function importTourFile(){
 const input=document.createElement('input');input.type='file';input.accept=`${TOUR_FILE_EXT},application/zip`;
 input.onchange=async()=>{const file=input.files?.[0];if(!file)return;
  try{const r=await readTourFile(file,{hashOf});
   const have=await Promise.all(r.courses.map(async c=>!!(await builtStore.bytes(c.hash))));
   let room=null;try{const est=await navigator.storage?.estimate?.();if(est?.quota)room=est.quota-(est.usage||0);}catch{}
   tourImport={...r,newCourses:r.courses.filter((c,i)=>!have[i]),room,file:file.name};tourView='import';openPanel('tour');}
  catch(e){toast(e.message);}};
 input.click();
}
function importPreviewHtml(){
 const r=tourImport,newBytes=r.newCourses.reduce((s,c)=>s+c.size,0),fits=r.room==null||r.room>newBytes*1.1;
 return `<div class="tour-hub"><header class="tour-head"><h2>${escape(r.tour.name)}</h2><small>FROM ${escape(r.file)}</small></header>`
  +`<p>${r.tour.events.length} events, ${r.tour.events.filter(e=>e.major).length} of them majors. ${r.courses.length?`${r.courses.length} built course${r.courses.length===1?'':'s'}, ${r.newCourses.length} new to this device, ${(newBytes/1e6).toFixed(1)} MB to keep.`:'Every course is generated, so nothing large to keep.'}</p>`
  +(fits?'':`<p class="field-error">This device has room for about ${(r.room/1e6).toFixed(0)} MB more, and the new courses need ${(newBytes/1e6).toFixed(0)} MB. Free some space (delete tours or built courses you no longer play), then open the file again.</p>`)
  +`<ol class="tour-cal">${r.tour.events.map(e=>`<li><span>WK ${e.week}</span><b>${escape(e.name)}${e.major?' <i>MAJOR</i>':''}</b><em>${escape(e.course.name||'')}</em></li>`).join('')}</ol>`
  +`<div class="tour-actions">${fits?'<button class="primary" data-tour="addimport">Add tour</button>':''}<button class="secondary" data-tour="cancelimport">Cancel</button></div></div>`;
}
async function addImportedTour(){
 const r=tourImport;if(!r)return;
 try{
  for(const [i,c] of r.newCourses.entries()){toast(`Keeping course ${i+1} of ${r.newCourses.length}…`);const bytes=await c.read();await builtStore.put(bytes);}
  const store=fwStore(),t=r.tour;if(store.tours.some(x=>x.id===t.id))t.id='t'+Date.now().toString(36);
  fwSave(t);tourImport=null;tourView='hub';toast(`${t.name} added.`);
 }catch(e){toast(e.message);}
 openPanel('tour');
}
// STROKES GAINED ON ROUND COMPLETE (strokes-gained.js): each person's round
// against a scratch golfer, in its four parts, from the holes their profile
// kept. A computer golfer and a scramble show none.
function gainedRoundHtml(){
 if(round.mode==='scramble')return '';
 const lines=round.players.map((p,i)=>{const q=profileOf(p);if(!q||isComputer(p))return '';
  const holes=(q.rounds.find(e=>e.id===round.uid)?.card||[]).map(h=>h?.sg).filter(Boolean);if(!holes.length)return '';
  const g=addGained(holes);
  return `<li><b>${escape(p.name)}</b> ${GAINED_PARTS.map(k=>`${escape(GAINED_NAMES[k])} ${gainedText(g[k])}`).join(' · ')} · <b>Total ${gainedText(g.total)}</b></li>`;}).filter(Boolean);
 return lines.length?`<section class="rh-res-gained"><small>STROKES GAINED AGAINST A SCRATCH GOLFER · BETA</small><ul>${lines.join('')}</ul></section>`:'';
}
// Round complete in a tour event: where the person stands, and the way on.
function eventResultHtml(){
 const e=eventOfRound();if(!e)return '';
 finishEventRound();
 const {ev}=e,me=ev.done?ev.results?.find(r=>r.id===YOU):null;
 const line=ev.done?(me?.place===1?`You win the ${ev.name}!`:me?.pos==='MC'?`You missed the cut at the ${ev.name}.`:`You finish ${me?.pos??'—'} at the ${ev.name}: ${me?.points??0} points.`)
  :`${ev.name}: round ${e.r+1} of ${ev.rounds} done.${ev.cut?ev.cut.made.includes(YOU)?' You made the cut.':' You missed the cut.':''}`;
 return `<section class="rh-res-event"><strong>${escape(line)}</strong><button type="button" class="primary" id="resTour">The leaderboard and the tour</button></section>`;
}
function renderTourHub(content){
 content.classList.add('tour-root');
 const store=fwStore(),t=activeTour(store),me=fwPerson();
 if(tourView==='edit'&&tourDraft){content.innerHTML=editorHtml(tourDraft,{courses:tourCourseChoices()});bindTourEditor(content);return;}
 if(tourView==='import'&&tourImport){content.innerHTML=importPreviewHtml();content.querySelectorAll('[data-tour]').forEach(b=>b.onclick=()=>{if(b.dataset.tour==='addimport')addImportedTour();else{tourImport=null;tourView=fwTour()?'hub':'start';openPanel('tour');}});return;}
 content.innerHTML=t&&tourView!=='start'?hubHtml(t,{personName:me.name}):startHtml({tours:store.tours,active:store.active});
 content.querySelectorAll('[data-tour]').forEach(b=>b.onclick=()=>tourAction(b.dataset.tour,b.dataset.id));
}
// The courses an event can be played on: every landscape (a new generated
// course on each), every saved course, built ones included.
function tourCourseChoices(){
 const out=BIOME_KEYS.map(k=>({value:`land:${k}`,label:`A new course in ${BIOMES[k]?.title||k}`}));
 for(const c of listCourses())out.push({value:c.built?`built:${c.built}`:`saved:${c.id}`,label:`${c.name}${c.built?' (built)':''}`});
 return out;
}
function courseFromChoice(v,seed){
 if(v.startsWith('land:'))return eventCourse(v.slice(5),seed,BIOMES[v.slice(5)]?.title||'');
 if(v.startsWith('saved:')||v.startsWith('built:')){const c=listCourses().find(x=>v==='saved:'+x.id||v==='built:'+x.built);if(c)return {name:c.name,settings:{...c.settings,holes:18},...(c.built?{built:c.built}:{})};}
 return null;
}
function tourAction(a,id){
 const store=fwStore(),me=fwPerson();
 try{
  if(a==='shipped'||a==='quick'){const t=a==='shipped'?shippedSeason({person:me}):quickSeason({seed:'Q'+Date.now().toString(36),person:me});fwSave(t);tourView='hub';}
  else if(a==='single'){const t=newTour({name:'A single tournament',seed:'S'+Date.now().toString(36),person:me,events:[{name:'The Fairway Invitational',week:1,course:eventCourse(BIOME_KEYS[Math.floor(Math.random()*BIOME_KEYS.length)],'SI'+Date.now().toString(36))}]});tourDraft=t;tourView='edit';}
  else if(a==='blank'){tourDraft=newTour({name:'My Tour',seed:'B'+Date.now().toString(36),person:me,events:[{name:'Season Opener',week:2,course:eventCourse(BIOME_KEYS[0],'B1'+Date.now().toString(36))}]});tourView='edit';}
  else if(a==='open'){store.active=id;fwSave(activeTour(store));tourView='hub';}
  else if(a==='delete'){const t=store.tours.find(x=>x.id===id);if(t&&confirmTwice(`delete:${id}`,`Press ✕ again to delete ${t.name}.`))removeTour(store,id);}
  else if(a==='switch'){tourView='start';}
  else if(a==='edit'){tourDraft=JSON.parse(JSON.stringify(fwTour()));tourView='edit';}
  else if(a==='start'){const t=fwTour();startEvent(t,{personIndex:me.index});fwSave(t);}
  else if(a==='play'){startEventRound();return;}
  else if(a==='finish'){const t=fwTour(),ev=t.current;while(ev.round<ev.rounds){drawField(ev,ev.round,[]);ev.round++;}const tied=playoffFor(ev);if(tied)drawPlayoff(ev,tied);finishEvent(ev);payTour(eventRewards(ev,{tourId:t.id,season:t.season}));fwSave(t);}
  else if(a==='next'){const t=fwTour();endEvent(t,t.current);if(seasonOver(t))payTour(seasonRewards(t,tourStandings(t)));fwSave(t);}
  else if(a==='season'){fwSave(nextSeason(fwTour()));}
  else if(a==='share'){shareTour(fwTour());return;}
  else if(a==='import'){importTourFile();return;}
 }catch(e){toast(e.message);}
 openPanel('tour');
}
// A press that deletes asks for a second press (as the round library does).
const confirmTwice=(key,msg)=>{if(confirmTwice.armed===key){confirmTwice.armed=null;return true;}confirmTwice.armed=key;toast(msg);setTimeout(()=>{if(confirmTwice.armed===key)confirmTwice.armed=null;},4000);return false;};
function bindTourEditor(content){
 const t=tourDraft,played=t.results.length+(t.current?1:0);
 const read=()=>{
  t.name=($('tourName').value||'My Tour').slice(0,48);
  t.defaults={...t.defaults,rounds:Number($('tourRounds').value),format:$('tourFormat').value,net:$('tourNet').value==='net',strength:$('tourStrength').value,size:Number($('tourSize').value),partners:Number($('tourPartners').value)};
  content.querySelectorAll('.tour-events li').forEach(li=>{const i=Number(li.dataset.i);if(i<played)return;const e=t.events[i];
   e.name=li.querySelector('.ev-name').value.slice(0,48)||e.name;e.week=Math.max(1,Math.min(52,Number(li.querySelector('.ev-week').value)||e.week));
   // Only a changed choice changes the course: an event left alone keeps its
   // own seed (the shipped season's courses never move).
   const v=li.querySelector('.ev-course').value;if(v!==eventCourseKey(e)){const c=courseFromChoice(v,`${t.seed}-${e.id}`);if(c)e.course=c;}
   const rv=li.querySelector('.ev-rounds').value;if(rv)e.rounds=Number(rv);else delete e.rounds;e.major=li.querySelector('.ev-major').checked;});
 };
 content.querySelectorAll('[data-tour]').forEach(b=>b.onclick=()=>{
  read();const a=b.dataset.tour,i=Number(b.closest('li')?.dataset.i);
  if(a==='add'){const n=t.events.length+1;t.events.push(cleanEventDef({id:`ev${Date.now().toString(36)}`,name:`Event ${n}`,week:Math.min(52,(t.events[t.events.length-1]?.week||0)+3),course:eventCourse(BIOME_KEYS[n%BIOME_KEYS.length],`${t.seed}-${n}`,BIOMES[BIOME_KEYS[n%BIOME_KEYS.length]]?.title)},n-1));}
  else if(a==='remove'&&i>=played&&t.events.length>1)t.events.splice(i,1);
  else if(a==='up'&&i>played)[t.events[i-1],t.events[i]]=[t.events[i],t.events[i-1]];
  else if(a==='down'&&i>=played&&i<t.events.length-1)[t.events[i+1],t.events[i]]=[t.events[i],t.events[i+1]];
  else if(a==='save'){if(fwSave(readTour(JSON.parse(JSON.stringify(t))))){tourDraft=null;tourView='hub';}}
  else if(a==='cancel'){tourDraft=null;tourView=fwTour()?'hub':'start';}
  openPanel('tour');
 });
}
// PLAYS LIKE, under the yards to the hole (plays-like.js): the club in hand at
// full swing, flown in today's wind, altitude and temperature to the hole's
// height, against the same strike on level ground in still air. Worked out
// again only when something it depends on changes -- two flights, a few
// milliseconds -- and not shown for a putt, where there is no flight to adjust.
let playsLikeKey='',playsLikeYards=null;
function drawPlaysLike(){
 const el=$('playsLike');if(!el||!course?.pin)return;
 const c=clubs[$('club').value],p=round.position,pin=course.pin;
 if(!c||!p||c.code==='PT'||course.surface(p.x,p.z)==='green'){el.textContent='';return;}
 // The stroke's wind (windFor: `settings` itself when steady, so the key is
 // today's).
 const w=windFor(),key=[p.x,p.z,pin.x,pin.z,$('club').value,c.speed,w.wind,w.windDirection,course.rotation].join();
 if(key!==playsLikeKey){
  playsLikeKey=key;
  const m=playsLike({distance:Math.hypot(pin.x-p.x,pin.z-p.z),rise:course.height(pin.x,pin.z)-course.height(p.x,p.z),
   bearing:Math.atan2(pin.x-p.x,pin.z-p.z),wind:localWind(w,course.rotation),
   altitude:course.bio.altitude,temperature:course.bio.temperature,launch:manualLaunch(c,1,1)});
  playsLikeYards=m==null?null:Math.round(m/YARD);
 }
 el.textContent=playsLikeYards==null?'':`PLAYS ${playsLikeYards}`;
}
// WHERE A TURN STARTS AIMING, and where A puts the aim back to: the middle of
// the fairway at the club's stock carry, or the pin near the end of the hole.
function defaultAim(){
 // A challenge turn starts aimed at its target, zone or called carry (`aimAt`).
 const p=round.position,target=challenge?.aimAt||fairwayAim(course,p,clubs[$('club').value].carry*YARD);
 aim=Math.atan2(target.x-p.x,target.z-p.z)*180/Math.PI;aimRange=Math.hypot(target.x-p.x,target.z-p.z);
 // NEVER AIMED OUT OF REACH (UI/UX pass V2): when even a full swing of this
 // club falls short of that aim -- the pin of a short par 4 uphill, from the
 // rough -- the turn starts at the club's reach along the fairway instead, so
 // "Out of reach" is something chosen, not where the game put you.
 if(!challenge?.aimAt&&$('club').value!=='putter'&&course?.pin){
  const ctx=swingContext(),at=m=>fairwayAim(course,p,m),air=windAt();
  const fits=m=>{const pt=at(m),t=targetShare({...ctx,metres:Math.hypot(pt.x-p.x,pt.z-p.z),rise:course.height(pt.x,pt.z)-course.height(p.x,p.z),bearing:Math.atan2(pt.x-p.x,pt.z-p.z),
   wind:air,altitude:course.bio.altitude,temperature:course.bio.temperature});return !t||!t.out;};
  const path=clubs[$('club').value].carry*YARD,reach=longestReach(fits,path);
  // null, or under 40% of the club's carry (PLACED): the ball model has no sensible
  // answer here, so the turn keeps the fairway aim and the meter says out of reach.
  if(reach!=null&&reach<path&&reach>path*.4){const pt=at(reach*.98);aim=Math.atan2(pt.x-p.x,pt.z-p.z)*180/Math.PI;aimRange=Math.hypot(pt.x-p.x,pt.z-p.z);}
 }
 // A putt starts aimed at the hole, the whole distance, however it is struck:
 // off a monitor the device measures it, and on the Swing Meter the circle is
 // the length the bar's target asks for (the putter's stock roll is only the
 // bar's full line).
 if($('club').value==='putter'){aim=Math.atan2(course.pin.x-p.x,course.pin.z-p.z)*180/Math.PI;aimRange=Math.max(.1,distance());}
}
// THE KEYBOARD SHORTCUTS added on 10 October 2026, after GSPro's (A resets the
// aim, I and K change club, H hides the interface, Tab lists the keys, and a
// key steps the camera to the landing area and the green -- GSPro's F3, which
// here is G: F3 is the browser's Find).
function resetAim(){
 if(!canNudgeAim())return;
 defaultAim();rangePlaced=aimTurned=false;touchAim();updateAim();view.setCamera(round.position,aim);updateHUD();
}
// G: from wherever the camera is, to the aim point, then the green, then back
// to the ball.
function stepTargetCamera(){
 const m=view.config.mode;
 cameraMode(m==='target'?'green':m==='green'?'player':'target');
}
// H hides everything drawn over the course -- for a picture, or a projector
// bay that wants nothing but the hole -- and H or Escape brings it back.
function toggleHud(on=!$('app').classList.contains('hud-hidden')){
 $('app').classList.toggle('hud-hidden',on);
 if(on)toast('Interface hidden. Press H to bring it back.');
}
// Tab lists every key, over the course; Tab or Escape puts it away.
function toggleKeysHelp(on=$('keysHelp').hidden){
 const box=$('keysHelp');if(!box)return;
 box.hidden=!on;

}
function updateHUD(){
 syncArmed();if(panel==='monitor')monitorSetup?.paint();
 const pinText=distance()<10?`${(distance()/.3048).toFixed(1)} ft`:`${Math.round(distance()/YARD)} yd`;if($('explorePin'))$('explorePin').textContent=pinText+' to hole';syncTeeSelect(course.tees);$('activeTee').value=teeFor(round.tee,Object.keys(course.tees))??round.tee;$('activeTee').disabled=!!flight||!!dropState||round.holeComplete;$('replayShot').disabled=appMode!=='play'||!lastShot||!!flight||!!dropState;for(const [id,key] of [['readSlope','greenGrid'],['readFlow','greenFlow'],['readHeat','greenHeat']]){
  const el=$(id);if(!el)continue;
  // Reading is off on a FLAT range green: the grid paints one colour and the
  // heat map one shade. Switches that can only produce a featureless wash are
  // disabled rather than left to disappoint. A range green with a slope set up
  // (Range controls) reads like any other.
  const flat=rangeMode&&!shapes(activeGreen(course)?.setup);
  el.disabled=flat;
  if(rangeMode&&!el.dataset.readTitle)el.dataset.readTitle=el.title;
  el.title=flat?'This green is flat: give it a slope in Range controls to read it':(el.dataset.readTitle||el.title);
  el.classList.toggle('on',!flat&&!!view.config[key]);
  el.setAttribute('aria-pressed',String(!flat&&!!view.config[key]));
 }
 // THE CARD DESCRIBES WHATEVER IS ON SCREEN, and a practice ground is not a
 // round. The range was already handled; the LAB never was, so it sat there
 // announcing "HOLE 01 / 09 · PAR 4 · PIN THU front" over a flat bench green.
 const practice=rangeMode;
 const p=round.player;
 // THE COURSE'S NAME, not its biome and not its seed. A seed is a serial
 // number; it was printed under the title, where a player reads it once, never
 // types it, and cannot do anything with it. The code behind the copy button is
 // the thing actually worth having, and the biome moves down to the subtitle so
 // the card still says where in the world you are.
 $('barCourse').textContent=playingCourseName();
 // A range has no hole number, no par and no pin position for the week. It does
 // have a distance, and that one is real -- it follows the green slider.
 // No leading zero: "01" read as "O1" in the old serif, and a hole number is
 // a count, not a code. The total rides beside it, lighter, on the same line.
 $('holeNumber').innerHTML=rangeMode?'Range':`${round.hole+1}<span>/${round.endless?'&infin;':round.holes}</span>`;$('holePar').textContent=practice?'—':holePar(course);
 // Which day the cups are cut for, and where on the green this one is. Front,
 // middle and back come round in turn as the round goes on.
 // The day moves up into the label, so the value is one word in one case:
 // "THU front" mixed capitals, lowercase and two sizes in a single slot.
 {const band=pinBandFor(round.hole);$('holePinLabel').textContent=practice?'Green':`Pin · ${pinDayOf(settings).slice(0,3)}`;$('holePin').textContent=practice?rangeGreenLabel(activeGreen(course)):band[0].toUpperCase()+band.slice(1);}
 // DISTANCE on the range is to the cup being played to -- the target aimed at
 // from the mats, or the green being chipped or putted on. On a course it is
 // the tee yardage.
 $('holeDistance').innerHTML=practice
  ? `${Math.round(distance()/YARD)}`
  : `${Math.round(teeOn(playTees(course),round.tee)?.yards??course.routeLength/YARD)}`;
 // THE GOLFER'S OWN COLOUR, on the two chips that say who is up: the same dot
 // as beside their scorecard row, so the chip and the name on the card are
 // recognisably the same person. (It was their tracer's colour too until 15
 // October 2026, when tracers became each golfer's own choice everywhere.)
 drawChallengeBar();
 // Their ball finish on the ball and their tracer style on the next shot.
 {const look=seatLooks(round.active);view.setBallFinish?.(look.ball);view.setTracer?.(look.tracer,playerTracer(round.active));applyMeterSkin(look.skin);}
 const initial=p.name[0]?.toUpperCase()||'P',chip=playerColour(round.active);
 for(const el of [$('playerInitial'),document.querySelector('.header-right .avatar')]){
  if(!el)continue;
  // The bar's chip keeps its player icon beside the letter (the pause list
  // shows the icon, not the letter: the owner, 18 October 2026).
  (el.querySelector('.av-letter')||el).textContent=initial;el.style.background=chip;el.style.color=PLAYER_INK;
 }
 // No Golfers & rules row inside a challenge: its group and rules are set (UI/UX pass V2).
 {const av=document.querySelector('.header-right .avatar');if(av)av.style.display=challenge?'none':'';}
 void p;
 // THE CHIP SAYS WHAT IT OPENS. There is no scorecard on a practice ground, so
 // the same button becomes the way into that golfer's shot data.
 if($('scoreNavLabel'))$('scoreNavLabel').textContent=practice?'Shot data':'Scorecard';
 // THE LINE IN THE SHOT PANEL says only that the hole or the round is over.
 // Between shots the score chip says whose shot it is.
 if(!flight)$('playerTurn').textContent=round.finished?'Round complete':round.holeComplete?'Hole complete':'';
 drawScoreChips();drawRoundHud();
 const lie=course.surface(round.position.x,round.position.z);ballOnGreen=lie==='green';
 view.setPinOut?.(ballOnGreen);
 // THE MAP FOLLOWS THE BALL ONTO THE GREEN. Framed on the green it also paints
 // the contour field, which is the view the 3D overlay cannot give you: from
 // the ball the far half of the green is a few pixels tall.
 //
 // Set HERE, immediately after the lie is read, rather than earlier in this
 // function -- read before it, `ballOnGreen` is the previous pass's answer and
 // the map frames the green one update after the ball arrives on it.
 if($('map'))$('map').mapFocus=onGreen()?'green':null;
$('lieLabel').textContent=surfaceLabel(lie);
 const rise=(course.height(course.pin.x,course.pin.z)-course.height(round.position.x,round.position.z))*3.28084;$('elevationLabel').textContent=`${rise<0?'↘':'↗'} ${Math.abs(rise).toFixed(0)} ft`;
 $('pinDistance').textContent=distance()<10?(distance()/.3048).toFixed(1):Math.round(distance()/YARD);if($('pinUnit'))$('pinUnit').textContent=distance()<10?'FEET TO HOLE':'YARDS TO HOLE';drawPlaysLike();setWindArrow();
 for(const b of $('aimPad').querySelectorAll('button'))b.disabled=!canNudgeAim();
 if($('shotControls')){
  // The light is driven by the DEVICE; which window shows is driven by `armed`,
  // which is the only state where the manual controls genuinely do nothing --
  // `takeShot` already refuses a swing while the monitor is armed. Keying it on
  // mere connection would take the shot button from someone who connected a
  // monitor but has not armed it, leaving them unable to hit.
  const state=monitorState();
  $('shotControls').dataset.monitor=state;
  $('world').classList.toggle('monitor-armed',armed);
  $('world').classList.toggle('meter-mode',meterMode());
  drawMonitorState(state);
  if($('monClub').value!==$('club').value)$('monClub').value=$('club').value;
 }
 $('clubHint').textContent=hud1?clubPanel(clubs[$('club').value]).line:$('club').value==='putter'?`${clubs.putter.carry} yd roll · Stimp 10 reference`:`${clubs[$('club').value].carry} yd carry`;drawShapeControls();drawLie();drawMeterScale();
 redrawMap();const playing=appMode==='play';if($('mulligan')){$('mulligan').disabled=!playing||!round.canMulligan()||!!flight||!!dropState;
  // Says why when it is off. "Nothing to take back yet" on a fresh tee is a
  // different answer from "finish the shot first", and a dimmed button with no
  // explanation reads as broken.
  $('mulligan').title=!playing?'':flight?'Finish the current shot first':dropState?'Finish the drop first'
   :round.canMulligan()?'Take back your last shot on this hole':'Nothing to take back on this hole yet';}if($('simDrop')){$('simDrop').disabled=!playing||rangeMode||!!flight||round.holeComplete||round.scrambleSelection||!!round.relief;
  // Sim drop places a ball somewhere on a HOLE. The range has no hole to place
  // it on, so the control was there doing nothing; now it says so.
  $('simDrop').title=rangeMode?'Sim drop places a ball on a hole, and the range has none':'';}if($('labTool'))$('labTool').hidden=!rangeMode;
 // The range controls open by themselves when the range does, and this is the
 // way back to them once closed -- there was none, so a closed window stayed
 // closed until the range was left and entered again.
 if($('rangeTool'))$('rangeTool').hidden=!rangeMode;
 // (The range is one field with no hole to show.)
 if($('holeFlyover'))$('holeFlyover').hidden=rangeMode;
 // (The tray's hidden "Putting options" button, #puttingLabel, went when Tools
 // and Settings became one window, 5 December 2026: putting is the window's
 // PUTTING tab.)
 icon();
}
// A putt is previewed by running the shot, not by describing it. Everything else
// keeps a straight target line, which is what an aim line means for a ball that
// is about to be in the air.
function updateAim(){const c=clubs[$('club').value];
 // NO PUTT PREVIEW (the owner's call, 14 October 2026). A putt used to draw the
 // path the ball would roll, break and all, which read the green for you. Now a
 // putt is a straight line to where you aim, for every way of playing, and the
 // break is read from the green -- the grid, the flow and the heat map. The
 // circle is the putt's length: the Swing Meter's bar and its target are drawn
 // from it on a flat green, and a monitor measures the stroke.
 puttPreview=null;
 const putt=c.code==='PT',range=aimRange??(putt?Math.max(.1,distance()):c.carry*YARD);aimPoint=aimTarget(round.position,aim,range);view.aimRing.visible=true;
 if(rangeMode&&course?.greens&&onMat()&&!flight)followAimGreen();
 // A tree in the way, found before the line is written so the view can dim
 // the line past it (findTreeWay, below).
 setTreeWay(putt?null:findTreeWay(c,range));
 // A curved shape is drawn curved, so a draw is seen to bend before it is hit.
 const track=armed?null:shapeTrack(c,range);
 // A putt's line lies on the green, 15 mm up, like the preview line did.
 if(track)view.setAimPath(track,range,.1);else view.setAim(aim,range,putt?.015:.1);
 // THE AIM, READABLE: the angle and the aim point's distance, on #world for the
 // smoke journeys (the old aim box that showed them is gone).
 $('world').dataset.aim=aim.toFixed(1);$('world').dataset.aimYards=(range/YARD).toFixed(1);
 drawLie();
 drawMeterScale();
 hideComputerAim();
}
// A TREE IN THE WAY OF THE SHOT (Fairway 1.0, 30 November 2026; the owner:
// "we need to make it clear if the tree is in between the ball and the aim
// point so users dont make mistakes"). The rule is flight-trees.js's: the
// club's swing with this shape flown once on level ground (swing-meter.js
// `previewFlight`, kept like `shapeTrack`'s), laid on the aim as the line is,
// against the trees within the circle and 40 m (PLACED). Shown by the word
// beside the lie (drawLie, round-hud.js `treeWayText`) and a ring where the
// flight meets the tree (tree-way.js, through view.setTreeWay); which kinds
// show is flight-trees.js TREE_WAY_SHOWN. Not on a putt, not for a computer
// golfer (its aim is not shown either), and cleared while a ball is in the air.
var treeWay=null,flightCache=new Map();
function findTreeWay(c,range){
 if(!round||!course||flight||computerUp())return null;
 const trees=course.world?.trees||course.trees;if(!trees?.length)return null;
 const launch=shapedLaunch(c,shotShape,{short:isShortGame()}),key=[c.speed,launch.vla,launch.spin,launch.axis].join();
 let base=flightCache.get(key);
 if(!base){if(flightCache.size>60)flightCache.clear();base=previewFlight(c,launch,c.speed);flightCache.set(key,base);}
 const o=round.position,points=flightOnHole(base,{origin:o,aim,range,ground:course.height(o.x,o.z)});
 const ball=course.world?course.toWorld(o):o,reach=range+40,near=[];
 for(const t of trees)if(Math.abs(t.x-ball.x)<reach&&Math.abs(t.z-ball.z)<reach&&Math.hypot(t.x-ball.x,t.z-ball.z)<reach)near.push(course.world?{...t,...course.toLocal(t)}:t);
 return treeWayShown(treeInFlight(points,near));
}
function setTreeWay(hit){treeWay=hit;view?.setTreeWay?.(hit);}
// A COMPUTER GOLFER'S AIM IS NOT SHOWN (the owner, 19 November 2026: "Do not
// show their aim line. It makes it look like they are aiming to miss when
// they do"). A computer golfer's aim carries its miss (golfer.js plans the
// shot it will hit, not the one it wants), so the line and the landing
// circle -- and the map's aim mark, redrawMap -- are hidden for its turn and
// come back for the next person's. Every turn sets its aim through
// updateAim, so this is the one place that needs it.
// A function and a `var`, not a const and a let: the map and updateAim can
// run while the module is still being read, before this line is reached.
// A golfer playing on another machine is not aiming here either, so their
// turn shows no aim line on this screen (online play).
function computerUp(){return appMode==='play'&&!rangeMode&&!challenge&&!!round&&(isComputer(round.player)||!seatHere(round.active));}
var aimHiddenForComputer=false;
function hideComputerAim(){
 if(computerUp()){view.aimLine.visible=false;view.aimRing.visible=false;aimHiddenForComputer=true;}
 else if(aimHiddenForComputer){aimHiddenForComputer=false;if(!flight&&!dropState&&!round.relief)view.aimLine.visible=true;}
}
// THE SHAPE ON THE COURSE. The club's full swing with this shape is flown once on
// level ground (swing-meter.js `previewTrack`), started off line by as much as it
// bends so it comes down on the aim line, and the track is scaled to the circle
// and turned onto the aim. A picture of the bend, not a forecast: wind and slope
// are not in it.
const trackCache=new Map();
function shapeTrack(c,range){
 if(shotShape.curve==='straight'||c.code==='PT')return null;
 const launch=shapedLaunch(c,shotShape,{short:isShortGame()}),key=[c.speed,launch.vla,launch.spin,launch.axis].join();
 let base=trackCache.get(key);
 if(!base){if(trackCache.size>60)trackCache.clear();base=previewTrack(c,launch,c.speed);trackCache.set(key,base);}
 const end=base.at(-1),k=range/Math.max(1,Math.hypot(end.x,end.z));
 const a=aim*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),o=round.position;
 return base.map(p=>({x:o.x+(p.x*ca+p.z*sa)*k,z:o.z+(-p.x*sa+p.z*ca)*k}));
}

// THE SWING, wired: the pull and push (swing-stroke.js judges it; swing-meter.js
// keeps the club, shape, lie and launch rules it feeds). The three-tap bar is
// gone (the owner, 16 November 2026: "remove the bar entirely. users can use the
// new push pull with the mouse, controller, or swipe on a touch screen"). Space
// no longer swings.
const golferDifficulty=()=>meterDifficulty(profileOf(round.player));
const isShortGame=()=>shortGame(clubs[$('club').value],distance()/YARD);
// The range's full shots are played off the mat, which no lie table touches; a
// chip on the range is played from wherever it lies, like anywhere else.
const currentLie=()=>onMat()?'tee':course.surface(round.position.x,round.position.z);
let meterFlash=null,meterScaleKey='';
function swingContext(){const c=clubs[$('club').value],short=isShortGame(),putt=c?.code==='PT';
 // The bar zooms to the shot the circle asks for (swing-meter.js): a putt to a
 // share of the putter's roll, a short full shot to a half or quarter swing.
 const zoom=!c||putt?1:swingZoom(fullCarry(c,shapedLaunch(c,shotShape,{short})),aimRange??c.carry*YARD);
 // The green as this hole plays it (`holeTurf`: a wet green putts a little
 // slower; `settings.turf` itself with weather off), so the putt meter's full
 // length, the blue stop and the struck putt's speed are sized on the green
 // the ball will roll on.
 const turf=holeTurf();
 return {club:c,shape:{...shotShape},short,lie:currentLie(),difficulty:golferDifficulty(),turf,zoom,
  ...(putt?{puttRange:puttRange(c,turf,aimRange??distance())}:{})};}
function canSwing(){return appMode==='play'&&!tour&&!flight&&!dropState&&view.config.mode!=='free'&&!round.holeComplete&&!round.scrambleSelection&&!round.relief&&!round.finished&&$('versionNotice').hidden&&!armed&&!isComputer(round.player)&&seatHere(round.active);}
// The stroke struck: hand it to the shot.
function releaseSwing(){
 const sw=swing;endPadStroke();
 // The stroke arrives judged (`sw.fx`); swingLaunch takes it as is.
 const out=swingLaunch(sw,sw.ctx);
 markCoached();
 gameAudio?.meterStop();
 gameAudio?.meterSound(out.strike.perfect?'perfect':out.strike.miss<=1?'zone':'miss');
 meterFlash={text:strokeWords(sw.fx,{putt:sw.putt,height:sw.ctx.shape.height,heightWord:strokeReport?.height}),perfect:out.strike.perfect,until:performance.now()+2600};
 drawMeter(performance.now());drawStrokeReport();
 takeShot(null,out);
 // The pad shuts a moment after the shot, its path still on it until then
 // (the owner, 16 November 2026: "it should only stay for just a second
 // before closing after the shot"); Swing brings it back, path and all.
 if(padOpen){clearTimeout(padCloseTimer);padCloseTimer=setTimeout(()=>{if(padOpen&&!swing)setPadOpen(false);},PAD_LINGER);}
}
// The stroke is over, struck or not. The pad stays open, showing its path.
function endPadStroke(){
 swing=null;$('world').classList.remove('swinging');$('swingPad')?.classList.remove('stroking');drawStroke();drawSwingPad();
}
// Escape, a lift before the push, the stick let go, the page going out of
// sight, or the turn changing under it: no stroke, nothing struck.
function cancelSwing(say=false,note=''){
 if(!swing)return;
 endPadStroke();gameAudio?.meterStop();
 if(say)toast('Swing cancelled. No stroke counted.');
 if(note)meterFlash={text:note,perfect:false,until:performance.now()+2200};
 drawShapeControls();drawMeter(performance.now());
}

// THE PULL AND PUSH, wired (pull-push-swing branch, 15-16 November 2026).
//
// HOW A SWING STARTS, by input:
// - THE SWING PAD (the owner, 16 November 2026, after the first try: "Lets
//   have the user press a 'shot button'. That brings up the push pull UI for
//   them to use, allow that UI element to be moved around and save its spot
//   after its moved"). The Swing button in the swing box opens and closes it.
//   A finger or the mouse presses anywhere in it, pulls down below the strike
//   line and pushes up through it. Its header drags it about, and where it was
//   left is kept on this device, once for a screen held upright and once for
//   one on its side (`PAD_KEY`). It lives in <body>, outside #app, so the Text
//   size zoom does not bend its pixels. Until then a drag down anywhere on the
//   course swung, the pad was drawn wherever the thumb landed, and its marks
//   grew with the pull.
// - A CONTROLLER'S RIGHT STICK opens the pad if it is closed and swings in it:
//   pulled down past STICK_START it starts a stroke whose thumb is the stick,
//   down for the distance, up through the middle and on (STICK_STRIKE) to
//   strike. Let go back to the middle and it is no stroke.
// While a stroke is under way the swing is `swing` with kind 'stroke', so the
// club, shape and aim hold still.
//
// THE AIM INDICATOR (the owner's ask, 15 November 2026): the dashed line down
// the pad is the push that sends the ball where the aim line on the course
// points. It leans on a side slope (swing-stroke.js `leanFor`); the faint fan
// from the thumb is how far off it the push may stray on this difficulty, lie
// and shot, and the green fan inside it is a perfect strike.
//
// OUT FROM UNDER THE THUMB (the owner, 16 November 2026: "Some things are
// getting lost behind my finger"): the distance is a ruler down the pad's
// left edge, with the blue stop on it and a dotted line across the pad at its
// depth; the yards being pulled are in the pad's header; everything else is
// above the thumb, where a hand does not cover it.
let lastTarget=null,lastStroke=null,strokeReport=null,lastPath=null;
// How far the ground falls across the aim line at the ball, in degrees,
// positive when the right side (looking down the aim) is lower.
function sideFall(){
 const p=round.position,a=aim*Math.PI/180,rx=Math.cos(a),rz=-Math.sin(a),d=1.5;
 return Math.atan2(course.height(p.x-rx*d,p.z-rz*d)-course.height(p.x+rx*d,p.z+rz*d),2*d)*180/Math.PI;
}
const padLean=ctx=>onMat()||!course?0:leanFor(sideFall(),ctx.difficulty,{putt:ctx.club.code==='PT'});
// The ruler's scale: what a full pull carries (rolls, for a putt), and in what.
function strokeScale(ctx){
 const putt=ctx.club.code==='PT',l=shapedLaunch(ctx.club,ctx.shape,{short:ctx.short});
 const full=putt?ctx.puttRange:fullCarry(ctx.club,l)*ctx.zoom,[unit,per]=putt&&full<20*YARD?['ft',1/.3048]:['yd',1/YARD];
 return {full,unit,per};
}
// Begin a stroke with the thumb (or stick) landing at (x, y) in the pad's
// drawing area at time t.
function beginStroke(t,x,y,{pointer=null,pointerType='',pad=false}={}){
 // A swing ends a hole's introduction and is played (never swallowed).
 if(!swing)endIntro('shot');
 if(swing||!canSwing()||!padGeo)return false;
 closePanel();setAimView(false);
 const ctx=swingContext(),putt=ctx.club.code==='PT',g=padGeo;
 swing={kind:'stroke',start:t,ctx,putt,power:null,done:false,pointer,pointerType,pad,seenAt:t,
  lean:padLean(ctx),fullPx:g.fullPx,scale:strokeScale(ctx)};
 meterFlash=null;strokeReport=null;lastPath=null;drawStrokeReport();
 $('world').classList.add('swinging');$('swingPad').classList.add('stroking');
 const r=$('swingArea').getBoundingClientRect();
 swing.box={left:r.left,top:r.top};
 swing.st=startStroke(t,x,y,{fullPx:g.fullPx,x0:g.x0,y0:g.y0,difficulty:ctx.difficulty,putt,lean:swing.lean,...(pad?{tempo:STROKE.tempoPad}:{})});
 swing.lastY=y;swing.stillAt=t;swing.drawnStill=null;
 gameAudio?.meterStart();
 drawShapeControls();drawMeterScale();drawStroke(t);drawMeter(t);
 return true;
}
// Every sample the browser has, not one a frame: the coalesced moves carry
// their own times, so a slow screen only spaces them further apart.
// Returns 'pull', 'through' (struck, following through) or 'done'.
function strokeSamples(e){
 const sw=swing;
 const list=e.type==='pointermove'&&e.getCoalescedEvents?e.getCoalescedEvents():[];
 for(const c of list.length?list:[e]){
  const x=c.clientX-sw.box.left,y=c.clientY-sw.box.top;
  if(Math.abs(y-sw.lastY)>1.5)sw.stillAt=c.timeStamp;
  sw.lastY=y;
  if(strokeMove(sw.st,c.timeStamp,x,y)==='done')return 'done';
 }
 return sw.st.result?'through':'pull';
}
function strokeMoveEvent(e){
 const sw=swing;if(sw?.kind!=='stroke'||!sw.st||sw.pad||e.pointerId!==sw.pointer)return;
 e.preventDefault();sw.seenAt=e.timeStamp;
 // A mouse whose button came up somewhere the page never heard about.
 if(e.pointerType==='mouse'&&e.buttons===0){strokeUp(e);return;}
 const s=strokeSamples(e);
 if(s==='done'){strikeStroke();return;}
 if(s==='pull')gameAudio?.meterMove(pullShare(sw.st,sw.lastY),'power');
 drawStroke(e.timeStamp);drawMeter(e.timeStamp);
}
// THE LIFT, from whichever of these arrives first: the pointer's own up or
// cancel, the pad losing it, a touch end with no fingers left (some phones
// drop the pointer events of a touch the system took over -- the owner's pad
// "showed up on the screen and wont go away", 16 November 2026), or the
// window losing focus. `e` is null for the last two. Called twice, the second
// finds no stroke and does nothing.
function strokeUp(e){
 const sw=swing;if(sw?.kind!=='stroke'||!sw.st||sw.pad)return;
 if(e&&e.pointerId!=null&&e.pointerId!==sw.pointer)return;
 // The lift may carry the last stretch of the push; after the strike it ends
 // the follow-through, and the ball leaves.
 if(e?.type==='pointerup'&&strokeSamples(e)==='done'){strikeStroke();return;}
 if(endStroke(sw.st)){strikeStroke();return;}
 cancelSwing(false,pulled(sw.st)?'No stroke: lifted before the push':'');
}
// THE CONTROLLER'S RIGHT STICK as the thumb, read once a frame (a pad has no
// events). Its deflection is turned into pad pixels: down from the middle is
// the pull, a full pull at STICK_FULL; the strike line sits STICK_STRIKE up
// from the middle, so a stick let go springs back to the middle without
// striking -- the little stretch between is squeezed into the first
// STICK_REST of a pull, under a swing's least. Past the strike line the rest of
// the stick's travel up is the follow-through, to STICK_THROUGH of a full pull
// at full deflection (High). Sideways is the line. Every number PLACED;
// RESEARCH *The pull-and-push swing*.
const STICK_START=.25,STICK_FULL=.95,STICK_STRIKE=-.3,STICK_REST=.03,STICK_IDLE=300,STICK_THROUGH=.65;
// Full deflection (STICK_FULL) is the end of overswing; a full swing is a little before it.
const stickPull=a=>a>=0?STICK_REST+Math.min(1,a/STICK_FULL)*(1+OVERSWING-STICK_REST)
 :a>=STICK_STRIKE?STICK_REST*(a-STICK_STRIKE)/-STICK_STRIKE
 :-STICK_THROUGH*(STICK_STRIKE-a)/(1+STICK_STRIKE);
function padStroke(pad,t){
 const ax=pad.axes[2]||0,ay=pad.axes[3]||0;
 if(!swing){
  if(ay<STICK_START||!canSwing()||panel||dropState||$('app').classList.contains('rh-paused'))return;
  // The stick's thumb lands on the pad's strike line, opening the pad first.
  if(!padOpen)setPadOpen(true);
  if(!padGeo||!beginStroke(t,padGeo.x0,padGeo.y0,{pad:true}))return;
  swing.idleAt=null;
 }
 const sw=swing;if(sw?.kind!=='stroke'||!sw.pad||!sw.st)return;
 const scale=sw.fullPx,x=sw.st.x0+ax*scale*(1+OVERSWING)/STICK_FULL,y=sw.st.y0+stickPull(ay)*scale;
 if(Math.abs(y-sw.lastY)>1.5)sw.stillAt=t;
 sw.lastY=y;
 if(strokeMove(sw.st,t,x,y)==='done'||throughDone(sw.st,t)){strikeStroke();return;}
 // Let go before the strike: back in the middle for a moment is no stroke.
 if(!sw.st.result&&Math.hypot(ax,ay)<.15){sw.idleAt??=t;if(t-sw.idleAt>STICK_IDLE){cancelSwing(false,pulled(sw.st)?'No stroke: the stick went back to the middle':'');return;}}
 else sw.idleAt=null;
 if(!sw.st.result)gameAudio?.meterMove(pullShare(sw.st,sw.lastY),'power');
 drawStroke(t);drawMeter(t);
}
// THE STROKE FINISHED: the follow-through has ended, so the height is known.
// The shot is put together here -- the start the bend picked (Push, Pull or
// Straight: `fx.start`, which swingLaunch turns into the club's angle), the
// height the follow-through picked, the spin dot (the draw or fade) as it was
// set -- the stroke judged against the allowance for that shape, and the shot
// sent. The old Curve box's curve stays Straight: the dot curves the ball.
function strikeStroke(){
 const sw=swing,st=sw.st,r=st.result;endStroke(st);
 const putt=sw.putt,height=putt?'normal':heightOf(st);
 const shape={...sw.ctx.shape,height,curve:'straight'};
 const fx=strokeEffect(r,zonesFor({...sw.ctx,shape},r.share),{difficulty:sw.ctx.difficulty,putt,lean:sw.lean});
 sw.ctx={...sw.ctx,shape};sw.power=r.share;sw.fx=fx;sw.done=true;
 strokeReport={player:round.player?.name,hole:round.hole,putt,difficulty:sw.ctx.difficulty,fx,back:r.back,idealBack:r.idealBack,
  height:putt?null:heightName(height,sw.ctx.short),dot:putt?null:(shape.dot||{x:0,y:0})};
 // THE PATH, KEPT (the owner, 16 November 2026: "allow the user to see the
 // pull and push path after the shot somehow"): the pad goes on showing what
 // the thumb did -- the trail, the top, the strike, the shape point, the
 // finish and the cell it picked -- for the second before it shuts
 // (`PAD_LINGER`), and whenever Swing opens it again before the next stroke.
 lastPath={player:round.player?.name,hole:round.hole,putt,difficulty:sw.ctx.difficulty,short:sw.ctx.short,lean:sw.lean,fullPx:st.fullPx,
  pts:st.pts.map(p=>({x:p.x,y:p.y})),top:{x:r.from.x,y:r.top},strike:r.strike,apex:r.apex,end:r.end||r.strike,
  cell:putt?null:cellOf(r.bend,followShare(st),sw.ctx.difficulty)};
 // Kept for a look from the console while it is tuned: what the thumb did.
 lastStroke={share:+r.share.toFixed(3),line:+r.line.toFixed(2),start:+r.start.toFixed(2),bend:+r.bend.toFixed(2),tempo:+r.tempo.toFixed(3),ms:Math.round(r.time),idealMs:Math.round(r.ideal),backMs:Math.round(r.back),follow:+followShare(st).toFixed(3),height,shape:fx.start,samples:r.samples,lean:+sw.lean.toFixed(2),parts:fx.parts};
 releaseSwing();
}
// THE PAD, DRAWN: everything in it is fixed to the pad, not to the pull (the
// owner, 16 November 2026: "The draw and fade should not grow in size as the
// user pulls back. It should be part of the shot UI"). Redrawn on every
// sample while a thumb is down, and when the club, aim or target changes;
// cheap SVG. In the drawing area's own px (`padGeo`):
//   - THE STRIKE LINE across the pad, a ball on it where the aim line crosses.
//   - THE AIM LINE, dashed, down the middle (leaning on a side slope).
//   - THE RULER down the left below the line: quarter marks with their yards,
//     overswing in orange, the blue stop (not on Hard) with a dotted line
//     across the pad at its depth, and the pull so far filled in.
//   - THE SHOT CELLS above the line (not for a putt): three columns -- PULL
//     on the left, STRAIGHT, PUSH on the right, where the ball starts -- fanned
//     from the SHAPE POINT below the line, crossed by the three heights. Where
//     the follow-through finishes is the shot; the cell lights as the thumb
//     gets there. (Draw and Fade columns until the owner's third try: the
//     curve is the spin ball's now.)
//   - While pulling: the line's allowance fanned up from the thumb.
//   - After a stroke: its path, kept (`lastPath`).
const SVGNS='http://www.w3.org/2000/svg';
function drawStroke(now=performance.now()){
 const svg=$('strokePad'),pad=$('swingPad');if(!svg||!padGeo)return;
 if(!pad||pad.hidden){if(svg.innerHTML){svg.innerHTML='';drawCue(null);}return;}
 const sw=swing?.kind==='stroke'&&swing.st?swing:null,ctx=sw?.ctx||swingContext();if(!ctx.club)return;
 const L=strokeLayers(ctx.difficulty),putt=ctx.club.code==='PT',st=sw?.st,struck=!!st?.result,g=padGeo;
 const lean=sw?sw.lean:padLean(ctx),k=Math.tan(lean*Math.PI/180),{x0,y0,fullPx,width}=g;
 // A point on the aim line `d` px below the strike line (negative: above it).
 const on=d=>[x0-k*d,y0+d],f=n=>n.toFixed(1);
 const share=st?(struck?st.result.share:pullShare(st,sw.lastY)):0,still=sw?now-sw.stillAt>150:true;if(sw)sw.drawnStill=still;
 const yards=L.showWhilePulling||still||struck;
 const scale=sw?.scale||strokeScale(ctx),label=s=>Math.round(scale.full*(s<=1?s:carryShare(s))*scale.per);
 const past=!sw&&lastPath&&lastPath.player===round.player?.name&&lastPath.hole===round.hole&&lastPath.fullPx===fullPx?lastPath:null;
 let h='';
 // THE SHAPE CELLS.
 if(!putt){
  const ay=STROKE.shapeFrom*fullPx,ap=on(ay),capY=y0-STROKE.throughCap*fullPx;
  // Where a way `a` degrees right of the aim, from the shape point, is at height Y.
  const at=(a,Y)=>[ap[0]+Math.tan((lean+a)*Math.PI/180)*(ap[1]-Y),Y];
  const lo=STROKE.laneAt-L.lane,hi=STROKE.laneAt+L.lane;
  const cols=[['pull',-hi,-lo],['straight',-L.straight,L.straight],['push',lo,hi]];
  const rows=[['low',0,STROKE.lowBelow],['normal',STROKE.lowBelow,STROKE.highFrom],['high',STROKE.highFrom,STROKE.throughCap]];
  const live=struck?shapeNow(st):null,cell=live?cellOf(live.bend,live.follow,ctx.difficulty):past?.cell||null;
  const poly=(a1,a2,Yb,Yt)=>[at(a1,Yb),at(a1,Yt),at(a2,Yt),at(a2,Yb)].map(p=>`${f(p[0])},${f(p[1])}`).join(' ');
  for(const [col,a1,a2] of cols){
   // The throat: from the shape point to the strike line, where the curve begins.
   h+=`<polygon class="sp-throat ${col}" points="${[ap,at(a1,y0),at(a2,y0)].map(p=>`${f(p[0])},${f(p[1])}`).join(' ')}"/>`;
   for(const [row,r1,r2] of rows){
    const lit=cell&&cell.column===col&&cell.row===row;
    h+=`<polygon class="sp-cell ${col} ${row}${lit?' lit':''}" points="${poly(a1,a2,y0-r1*fullPx,y0-r2*fullPx)}"/>`;
   }
   const m=at((a1+a2)/2,capY);
   h+=`<text class="sp-col ${col}${cell?.column===col?' lit':''}" x="${f(m[0])}" y="${f(capY-6)}">${col==='straight'?'STRAIGHT':col.toUpperCase()}</text>`;
  }
  for(const [row,r1,r2] of rows)h+=`<text class="sp-row${cell?.row===row?' lit':''}" x="4" y="${f(y0-(r1+r2)/2*fullPx)}" dy=".35em">${escape(heightName(row,ctx.short).toUpperCase())}</text>`;
 }
 // The aim line, from the end of overswing to the top of the pad.
 const a=on(fullPx*(1+OVERSWING)),b=on(-fullPx*STROKE.throughCap-(putt?0:14));
 h+=`<line class="sp-aim" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"/>`;
 if(putt||Math.abs(lean)>=.5)h+=`<text class="sp-tag" x="${f(b[0])}" y="${f(b[1]-4)}">AIM${Math.abs(lean)>=.5?` · leans ${lean<0?'left':'right'}`:''}</text>`;
 // The strike line, and the ball on it.
 h+=`<line class="sp-strike" x1="0" y1="${f(y0)}" x2="${width}" y2="${f(y0)}"/><circle class="sp-ball" cx="${f(x0)}" cy="${f(y0)}" r="5"/>`;
 // THE RULER.
 const rx=12,ry=d=>y0+d;
 h+=`<line class="sp-rule" x1="${rx}" y1="${f(y0)}" x2="${rx}" y2="${f(ry(fullPx))}"/><line class="sp-over" x1="${rx}" y1="${f(ry(fullPx))}" x2="${rx}" y2="${f(ry(fullPx*(1+OVERSWING)))}"/>`;
 if(share>0)h+=`<line class="sp-fill${share>1?' over':''}" x1="${rx}" y1="${f(y0)}" x2="${rx}" y2="${f(ry(fullPx*share))}"/>`;
 for(const s of [.25,.5,.75,1]){h+=`<line class="sp-tick${s===1?' full':''}" x1="${rx-5}" y1="${f(ry(fullPx*s))}" x2="${rx+(s===1?10:6)}" y2="${f(ry(fullPx*s))}"/>`;
  if(yards)h+=`<text class="sp-yd" x="${rx+13}" y="${f(ry(fullPx*s))}" dy=".35em">${label(s)}</text>`;}
 // The blue stop, on the ruler and across the pad (not on Hard).
 if(L.showWhilePulling&&lastTarget&&!lastTarget.out){const y=ry(fullPx*lastTarget.share);
  h+=`<line class="sp-stopline" x1="${rx}" y1="${f(y)}" x2="${width}" y2="${f(y)}"/><path class="sp-target" d="M${rx} ${f(y)} l9 -6 v12 Z"/>`;}
 const fan=(ox,oy,len,from,to,cls)=>{const r1=from*Math.PI/180,r2=to*Math.PI/180;
  return `<path class="${cls}" d="M${f(ox)} ${f(oy)} L${f(ox+Math.sin(r1)*len)} ${f(oy-Math.cos(r1)*len)} L${f(ox+Math.sin(r2)*len)} ${f(oy-Math.cos(r2)*len)} Z"/>`;};
 if(st){
  const pull=sw.lastY-y0,tx=st.pts.at(-1).x;
  if(!struck&&pull>8){
   // How far off the line the push may START: the zone and the perfect band,
   // fanned up from the thumb toward the shape point.
   const z=zonesFor(ctx,Math.max(.05,share)),deg=STROKE.degPerBar,len=Math.max(30,sw.lastY-shapeY(st,pull));
   h+=fan(tx,sw.lastY,len,lean-z.zone*deg,lean+z.zone*deg,'sp-zone')+fan(tx,sw.lastY,len,lean-z.perfect*deg,lean+z.perfect*deg,'sp-perfect');
  }
  h+=`<polyline class="sp-trail" points="${st.pts.slice(-240).map(p=>`${f(p.x)},${f(p.y)}`).join(' ')}"/>`;
  h+=`<circle class="sp-thumb${share>1&&!struck?' over':''}" cx="${f(tx)}" cy="${f(sw.lastY)}" r="16"/>`;
 }else if(past){
  // The last stroke's path: the trail, where it turned at the top, where it
  // crossed the line, the shape point, and where it finished.
  h+=`<polyline class="sp-ghost" points="${past.pts.map(p=>`${f(p.x)},${f(p.y)}`).join(' ')}"/>`;
  h+=`<circle class="sp-mark top" cx="${f(past.top.x)}" cy="${f(past.top.y)}" r="4"/><circle class="sp-mark" cx="${f(past.strike.x)}" cy="${f(past.strike.y)}" r="4"/>`;
  if(!past.putt)h+=`<circle class="sp-mark" cx="${f(past.apex.x)}" cy="${f(past.apex.y)}" r="3"/><circle class="sp-mark end" cx="${f(past.end.x)}" cy="${f(past.end.y)}" r="6"/>`;
 }
 svg.innerHTML=h;
 // The live yards go in the header, clear of the thumb.
 const read=$('swingPadRead');
 if(read){const t=sw&&!struck&&share>0&&yards?`${label(share)} ${scale.unit}`:sw&&!struck&&share>0?'PULLING':`${ctx.club.label} · SWING`;if(read.textContent!==t)read.textContent=t;}
 // THE PACE CUE (Easy and Normal, not a putt; `drawCue`).
 const cueShare=L.cue&&!putt?(st?(!struck&&still&&share>=.06?share:0):lastTarget&&!lastTarget.out?lastTarget.share:.75):0;
 drawCue(!cueShare||(!st&&!canSwing())?null:{from:st?[st.pts.at(-1).x,sw.lastY]:null,share:cueShare,ms:idealPush(cueShare,st?st.tempo:STROKE.tempo),on});
}
// THE PACE CUE: a gold dot playing the swing's rhythm, over and over -- not a
// target to stop on. At rest it plays the WHOLE swing for the blue stop's
// pull: down from the line at the backswing's pace (`STROKE.backRatio` times
// the push), a moment at the top, up through the line at the push's pace, and
// on into NORMAL (the owner, 16 November 2026: "The pace marker only shows the
// follow through. Shouldn't pull back also be included?"). Resting at the top
// of a pull, it plays the rest of it from the thumb. Only the push is judged.
// It lives in its own layer, rebuilt only when it changes, so its animation
// is not restarted by every sample.
let cueKey='';
function drawCue(c){
 const g=$('strokeCue');if(!g)return;
 const key=c?[c.from?Math.round(c.from[0]/3):'r',c.from?Math.round(c.from[1]/3):'',Math.round(c.share*100),Math.round(c.ms/10),padGeo?.fullPx,Math.round(c.on(0)[0])].join():'';
 if(key===cueKey)return;cueKey=key;
 if(!c){g.innerHTML='';return;}
 const f=n=>n.toFixed(1),fp=padGeo.fullPx,line=c.on(0),through=c.on(-fp*(STROKE.lowBelow+STROKE.highFrom)/2),ms=c.ms;
 // Stops along the way, each with the time it is reached.
 const stops=[];
 if(!c.from){const top=c.on(fp*c.share),back=ms*STROKE.backRatio;stops.push([line,0],[top,back],[top,back+150]);}
 else stops.push([c.from,0]);
 const lineAt=stops.at(-1)[1]+ms;
 stops.push([line,lineAt],[through,lineAt+ms*.45]);
 const end=stops.at(-1)[1],cycle=end+Math.max(500,end*.6),kt=stops.map(s=>(s[1]/cycle).toFixed(4)).concat('1').join(';');
 const vals=i=>stops.map(s=>f(s[0][i])).concat(f(stops.at(-1)[0][i])).join(';'),op=stops.map(()=>'1').concat('0').join(';');
 const anim=(attr,v)=>`<animate attributeName="${attr}" values="${v}" keyTimes="${kt}" dur="${f(cycle)}ms" repeatCount="indefinite"/>`;
 g.innerHTML=`<text class="sp-cuetag" x="${f(padGeo.width-4)}" y="${f(padGeo.y0+14)}">PACE</text>`
  +`<circle class="sp-cue" r="6" cx="${f(stops[0][0][0])}" cy="${f(stops[0][0][1])}">${anim('cx',vals(0))}${anim('cy',vals(1))}${anim('opacity',op)}</circle>`;
}
// The strike allowance for this swing, from the meter's own strikeZone.
function zonesFor(ctx,power){
 const l=shapedLaunch(ctx.club,ctx.shape,{short:ctx.short});
 const putt=ctx.club.code==='PT';
 return strikeZone({difficulty:ctx.difficulty,shape:l.zone,lie:ctx.lie,putt,power,share:putt?power:power*(ctx.zoom??1)});
}
// THE LINE OF WORDS where the bar was: what to do now, what the last stroke
// did, or Out of reach. Cheap; called on every sample while a stroke runs.
function drawMeter(t){
 const box=$('swingMeter');if(!box||box.hidden)return;
 const stroking=swing?.kind==='stroke'&&!!swing.st;
 const hint=$('smHint'),flashing=!swing&&meterFlash&&t<meterFlash.until;
 const over=stroking&&pullShare(swing.st,swing.lastY)>1;
 box.classList.toggle('over',over);
 if(stroking&&swing.st.result)hint.innerHTML=swing.putt?'Struck':'Finish in the cell you want: the way it goes is where the ball starts, how far the height';
 else if(stroking)hint.innerHTML=over?'Overswing: push when ready':'Push up through the line <span class="sm-esc"><kbd>Esc</kbd> cancels</span>';
 else if(flashing||(flight&&meterFlash))hint.textContent=meterFlash.text;
 else if(box.classList.contains('out-of-reach'))hint.innerHTML='<span class="sm-out">Out of reach: take more club</span>';
 // At rest, how to swing (keys.js swingStrip).
 else{const html=swingStripHtml();if(hint.innerHTML!==html)hint.innerHTML=html;}
 box.classList.toggle('perfect',!!(flashing&&meterFlash.perfect));
 box.dataset.stage=stroking?'stroke':'ready';
}
// THE SWING STRIP (UI/UX pass, 21 October 2026): how to swing and aim beside
// the words at rest. The first-timer could not find the swing: nothing on the
// round screen named it.
function swingStripHtml(){
 const touch=matchMedia('(pointer:coarse)').matches;
 return swingStrip({touch,putting:!!ballOnGreen}).map(([k,w])=>touch?`${escape(k)} ${escape(w)}`:`<span class="sm-key"><kbd>${escape(k)}</kbd>${escape(w)}</span>`).join('');
}
// THE FIRST SWING, COACHED (UI/UX pass): the three taps spelled out over the
// meter until this device has seen one swing taken with it. Kept per device in
// localStorage, not on a profile: it is about this screen and these keys.
const COACH_KEY='fairway-coach-v1';
function coachSeen(){try{return localStorage.getItem(COACH_KEY)==='1';}catch{return true;}}
function markCoached(){try{localStorage.setItem(COACH_KEY,'1');}catch{}const c=$('swingCoach');if(c)c.hidden=true;}
function drawCoach(){
 const c=$('swingCoach');if(!c)return;
 // Only on the shot itself: not in free flight or another view, not under the
 // key list or the Tab numbers. Nor over a hole's introduction (its card is
 // the one card then).
 const on=hud1&&appMode==='play'&&!menuBackdrop&&!armed&&!coachSeen()&&!swing&&!intro.busy()&&!$('swingMeter').hidden&&!flight&&!panel&&view.config.mode==='player'&&!allNumbers&&$('keysHelp').hidden;
 if(on&&!c.innerHTML)c.innerHTML=`<strong>YOUR FIRST SWING</strong><ol>${COACH_STEPS.map(t=>`<li>${escape(t)}</li>`).join('')}</ol><small>A finger, the mouse, or a controller's right stick · <kbd>?</kbd> every key</small>`;
 if(c.hidden===on)c.hidden=!on;
}
// The still parts: whether the swing's words and numbers show at all, and the
// title (club, difficulty, and a half or quarter pull for a short shot).
// Redrawn only when one of those changes.
function drawMeterScale(){
 const box=$('swingMeter');if(!box||!course||!clubs[$('club').value])return;
 const show=appMode==='play'&&!armed&&(!flight||meterFlight())&&!round.finished&&!round.holeComplete&&!round.scrambleSelection&&!round.relief&&!dropState;
 if(box.hidden===show)box.hidden=!show;
 if(!show){drawSwingPad();return;}
 const ctx=swing?.ctx||swingContext(),c=ctx.club,putt=c.code==='PT';
 const key=[c.label,ctx.difficulty,ctx.zoom,putt].join();
 if(key!==meterScaleKey){
  meterScaleKey=key;
  const zoomed=putt?'':ctx.zoom===.25?' · quarter swing':ctx.zoom===.5?' · half swing':'';
  $('smTitle').textContent=`${c.label} · ${difficultyOf(ctx.difficulty).label}${zoomed}`;
 }
 drawTarget();
 drawStrokeReport();
 drawMeter(performance.now());
 drawSwingPad();
}
// WHAT YOU HIT (the owner, 16 November 2026: "for all of the following, show
// on the screen via some sort of feedback what the user hit"). A row in the
// swing box after each stroke: the line, where it started
// (Push, Pull, Straight), the height, the spin -- backspin and the draw or
// fade -- and the TEMPO GAUGE -- quick on the left, the ideal in the middle
// with its perfect band, slow on the right, the push marked on it with its
// time beside the ideal (on Easy, shown but not judged), and the backswing's
// ratio to it (judged on Hard). Kept until the next stroke starts, for the
// golfer who hit it and this hole only.
// WHERE IT SITS (the owner, 16 November 2026: "we now have sort of two sets of
// data ... remove [carry, total, apex] and move the tempo box and the pull,
// line, start, height, spin boxes down to fill that gap"): the chips are a row
// just above the Spin and Swing buttons (`#strokeReport`), and the tempo box
// (`#strokeTempo`) is the first cell of their row, where carry, total and apex
// were. With nothing to show the tempo cell keeps its place, empty, so the
// buttons never move.
// CARRY AND TOTAL CAME BACK as the row's last two chips (the owner, 17
// November 2026: "I think i do miss carry and total"). They are written once
// each, never counting up (the row is a polite live region): CARRY when the
// ball lands, TOTAL when it stops, a dash until then. A putt has only its
// total.
// THE PULL CHIP WENT (the owner, 17 November 2026: remove "the distance
// one"). It was the carry the pull ASKED for -- a clean strike of that length
// in still air -- and beside the real carry and total it read as a third
// distance that matched neither. How far a pull reaches is still on the pad
// itself, in its yard marks as you pull (`drawSwingPad`).
function drawStrokeReport(){
 const box=$('swingMeter'),row=$('smResult');if(!box||!row)return;
 let el=$('strokeReport'),tp=$('strokeTempo');
 if(!el){el=document.createElement('div');el.id='strokeReport';el.className='stroke-report';el.setAttribute('aria-live','polite');box.insertBefore(el,row);}
 if(!tp){tp=document.createElement('div');tp.id='strokeTempo';tp.className='srp-tempo empty';tp.setAttribute('aria-live','polite');row.prepend(tp);}
 const r=strokeReport,mine=!!r&&!swing&&r.player===round.player?.name&&r.hole===round.hole;
 if(el.hidden===mine)el.hidden=!mine;
 if(!mine){if(el.innerHTML){el.innerHTML='';el.dataset.shown='';}if(tp.innerHTML){tp.innerHTML='';tp.dataset.shown='';tp.className='srp-tempo empty';tp.removeAttribute('title');}return;}
 const {line,start,tempo,back}=r.fx.parts,chip=(k,v,bad=false)=>`<span class="srp-chip${bad?' bad':''}"><small>${k}</small><b>${v}</b></span>`;
 let h=chip('LINE',line.miss>0?`${Math.abs(line.deg).toFixed(1)}° ${line.side>0?'R':'L'}`:'✓',line.miss>0);
 if(start)h+=chip('START',{push:'PUSH',pull:'PULL',straight:'STRAIGHT'}[start.shape]+(start.miss>0?(start.shape==='straight'?' ~':start.extra===(start.shape==='push'?1:-1)?' +':' −'):''),start.miss>0);
 if(r.height)h+=chip('HEIGHT',escape(r.height.toUpperCase()));
 if(r.dot){const d=r.dot,on=Math.hypot(d.x,d.y)>.05,pct=Math.round((dotSpin(d)-1)*100),side=Math.round(d.x*SPIN_DOT.axis);
  h+=chip('SPIN',on?`${pct>=0?'+':''}${pct}%${side?` · ${side<0?'DRAW':'FADE'} ${Math.abs(side)}°`:''}`:'CLUB');}
 {const rec=cardRecord(),ours=!!rec&&!rec.typed&&rec.player===r.player&&rec.hole===r.hole;
  const landed=ours&&(!flight||!(flight.elapsed<(flight.record?.result?.hang??0))),stopped=ours&&!rec.live;
  const cells=shotGrid(ours?rec:null,{fields:['carry','total'],columns:0}).cells,val=(c,shown)=>shown&&!c.blank?`${c.value}${c.unit?` ${c.unit}`:''}`:'—';
  if(!r.putt)h+=chip('CARRY',val(cells[0],landed));
  h+=chip('TOTAL',val(cells[1],stopped));}
 // The tempo: the push judged on the gauge; the backswing beside it against
 // its 3:1, judged on Hard only (swing-stroke.js `backRatio`).
 let th='';
 if(tempo){const g=tempoGauge(tempo.ratio,r.difficulty),at=50+g.at/1.4*50,pw=g.perfect/1.4*50,s=ms=>(ms/1000).toFixed(2),bj=!!back?.judged,bad=bj&&back.miss>0;
  th=`<small>TEMPO${tempo.judged?'':' (not judged)'}</small><i class="srp-gauge"><i class="srp-zone"></i><i class="srp-ok" style="left:${(50-pw).toFixed(1)}%;width:${(2*pw).toFixed(1)}%"></i><i class="srp-mark" style="left:${at.toFixed(1)}%"></i></i><b>push ${s(tempo.ms)} s <em>· ideal ${s(tempo.ideal)}</em></b>${r.back>0?`<b class="srp-back${bad?' bad':''}">back ${s(r.back)} s <em>· ${(r.back/Math.max(1,tempo.ms)).toFixed(1)} : 1, ideal ${STROKE.backRatio} : 1${bj?'':' (judged on Hard)'}</em></b>`:''}<span class="srp-ends"><em>QUICK</em><em>SLOW</em></span>`;
  tp.title=`Your push against the ideal pace, and your backswing against three times it${bj?'':' (the backswing is judged on Hard)'}`;}
 else tp.removeAttribute('title');
 tp.className=`srp-tempo${!tempo?' empty':tempo.judged&&tempo.miss>0?' bad':''}`;
 if(el.dataset.shown!==h){el.dataset.shown=h;el.innerHTML=h;}
 if(tp.dataset.shown!==th){tp.dataset.shown=th;tp.innerHTML=th;}
}
// ON THE SWING METER THE FLOATING NUMBER TILES ARE GONE (the owner's call, 14
// October 2026), and the meter stays up through the flight. Until 16 November
// 2026 its row carried carry, total and apex, counting up as the ball went;
// the owner then took them out ("we now have sort of two sets of data"), and
// the row holds the stroke's tempo beside the Spin and Swing buttons
// (`drawStrokeReport`). With a launch monitor armed -- or for a typed or lab
// shot -- the tiles do the job as before (`meterMode`).
const meterFlight=()=>!!flight&&!flight.replay&&!!flight.record&&!flight.record.typed;
const meterMode=()=>!armed&&!cardRecord()?.typed;
// THE BLUE STOP (Phase 2 of the meter): the pull that lands the ball in the
// aim circle (swing-meter.js `targetShare`; for a putt, the length on a flat
// green), drawn on the stroke pad (`lastTarget`) and, as a share of a full
// pull, on the words box's `data-target` for the smoke harness to read.
// Sweeping the aim asks for it every frame and a full shot's answer is two
// flights and a bisection, so while the aim is moving it is worked out at most
// ten times a second, and once more when it stops.
let targetKey='',targetAt=0,targetTimer=0;
function drawTarget(force=false){
 const box=$('swingMeter');if(!box||box.hidden||!course)return;
 const ctx=swing?.ctx||swingContext(),c=ctx.club;if(!c)return;
 const putt=c.code==='PT',range=aimRange??(putt?distance():c.carry*YARD);
 // The stroke's wind (windFor: `settings` itself when steady, so the key is today's).
 const w=windFor(),key=[round.position.x,round.position.z,aim.toFixed(2),range.toFixed(2),c.label,c.speed,JSON.stringify(ctx.shape),ctx.short,ctx.lie,ctx.difficulty,ctx.puttRange??0,w.wind,w.windDirection,holeTurf().stimp].join();
 if(key===targetKey)return;
 const now=performance.now();
 if(!force&&now-targetAt<100){clearTimeout(targetTimer);targetTimer=setTimeout(()=>drawTarget(true),110);return;}
 targetAt=now;targetKey=key;
 let t=null;
 if(putt){
  // On a flat green: the slope is the golfer's to read, so the marker does
  // not read it for them (the putt preview went the same day).
  const f=lieFactor(ctx.lie),share=range/(ctx.puttRange*f*f);t=share>1?{share:1,out:true}:{share,out:false};
 }else{
  const p=round.position,pt=aimTarget(p,aim,range);
  t=targetShare({...ctx,metres:range,rise:course.height(pt.x,pt.z)-course.height(p.x,p.z),bearing:aim*Math.PI/180,
   wind:localWind(w,course.rotation),altitude:course.bio.altitude,temperature:course.bio.temperature});
  // On a zoomed pull: the share of the full swing over the zoom.
  if(t&&ctx.zoom<1){const s=t.share/ctx.zoom;t=t.out?t:s>1?{share:1,out:true}:{share:s,out:false};}
 }
 // THE WORDS FOLLOW (audit 6 look, 22 October 2026): the words line is
 // written by drawMeter, which at rest runs only when something calls it. A
 // new turn changes the club before the aim, so the target was briefly out of
 // reach (a sand wedge still aimed 239 yd away), the line said "Out of reach:
 // take more club", and when the aim came back to the pin at 47 yd the words
 // stayed. A change of reach redraws them.
 const was=box.classList.contains('out-of-reach');
 // The pad draws it except on Hard, where your own pull lengths are the skill.
 lastTarget=t;
 box.dataset.target=t&&!t.out?t.share.toFixed(4):'';
 if(!swing)drawStroke();
 box.classList.toggle('out-of-reach',!!t?.out);
 if(was!==!!t?.out&&!swing)drawMeter(performance.now());
}
// THE SPIN BALL (the owner, 16 November 2026: "a golf ball icon with a dot they
// can drag around. The dot would change the backspin as well as the spin
// axis"), in place of the Curve, Height and Spin boxes -- curve and height now
// come from the swing itself. Where the dot sits on the ball is where it is
// struck (swing-meter.js `SPIN_DOT`): low for more backspin, high for less,
// left for a DRAW and right for a FADE -- side spin tilts the ball's spin axis,
// and that tilt is what curves it (the owner, 16 November 2026: "What impacts
// draw and fade is the ball spin correct? So our spin meter should expose
// that"). The words are a right-hander's; the ball bends the way the dot sits
// for everyone. While it is dragged the big copy shows the numbers the ball
// will leave with: its backspin in rpm and its spin axis. It resets every turn
// and is fixed once a swing has started; a putt has none.
const dotOf=()=>shotShape.dot||{x:0,y:0};
function spinWords(d){
 if(Math.hypot(d.x,d.y)<=.05)return 'the club\'s own';
 const pct=Math.round((dotSpin(d)-1)*100),side=Math.round(d.x*SPIN_DOT.axis);
 return `${pct>=0?'+':''}${pct}% backspin${side?`, ${Math.abs(side)} degrees of ${side<0?'draw':'fade'}`:''}`;
}
// The numbers the dot sets for this club, at a normal height: the backspin
// and the spin axis, negative curving left. What the ball model flies.
function spinNumbers(c,d){
 const l=shapedLaunch(c,{...shotShape,dot:d,height:'normal',curve:'straight'},{short:isShortGame()});
 return {rpm:Math.round(l.spin/10)*10,axis:Math.round(l.side)};
}
function drawShapeControls(){
 const c=clubs[$('club').value];if(!c||!$('shapeControl'))return;
 const putt=c.code==='PT',locked=putt||!!swing||!!flight,d=dotOf();
 for(const dot of [$('spinDot'),$('spinPad')?.querySelector('.spin-pad-ball i')])if(dot){dot.style.left=(50+d.x*40)+'%';dot.style.top=(50+d.y*40)+'%';}
 const read=$('spinPadRead');
 if(read&&!putt&&!$('spinPad').hidden){const n=spinNumbers(c,d);
  read.innerHTML=`<span><small>BACKSPIN</small><b>${n.rpm.toLocaleString('en-US')} rpm</b></span><span><small>SPIN AXIS</small><b>${n.axis?`${Math.abs(n.axis)}° ${n.axis<0?'L · DRAW':'R · FADE'}`:'0° · STRAIGHT'}</b></span>`;}
 $('pickSpin').disabled=locked;
 $('pickSpin').setAttribute('aria-label',`Spin: ${spinWords(d)}. Drag the dot to change it, tap to centre it`);
 $('shapeControl').classList.toggle('putt',putt);
 $('shapeControl').classList.toggle('spun',Math.hypot(d.x,d.y)>.05);
 $('meterLabel').textContent=difficultyOf(golferDifficulty()).label;
}
// Move the dot (a controller's d-pad, a quarter at a time), or put it back.
function setDot(d){
 if(swing||flight||armed||appMode!=='play'||clubs[$('club').value]?.code==='PT')return;
 const v=clampDot(d);shotShape={...shotShape,dot:Math.hypot(v.x,v.y)<.06?{x:0,y:0}:v};
 drawShapeControls();updateAim();
}
const nudgeDot=(dx,dy)=>{const d=dotOf();setDot({x:d.x+dx,y:d.y+dy});};
// Dragging the dot: press the ball and drag -- anywhere, the finger need not
// stay on it -- and the dot follows, a full drag of SPIN_REACH px from the
// middle to the edge; a big copy of the ball shows above it meanwhile. A tap
// that never moves puts the dot back in the middle.
const SPIN_REACH=70;
function bindSpinBall(){
 const b=$('pickSpin');if(!b)return;
 let drag=null;
 const pad=document.createElement('div');pad.id='spinPad';pad.className='spin-pad';pad.hidden=true;pad.setAttribute('aria-hidden','true');
 pad.innerHTML='<span class="spin-pad-face"><em class="spin-edge top">LESS SPIN</em><em class="spin-edge left">DRAW</em><span class="spin-pad-ball"><i></i></span><em class="spin-edge right">FADE</em><em class="spin-edge bottom">MORE SPIN</em></span><div class="spin-pad-read" id="spinPadRead"></div>';
 $('world').append(pad);
 b.addEventListener('pointerdown',e=>{if(b.disabled||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();e.stopPropagation();
  drag={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY,from:dotOf(),moved:false};try{b.setPointerCapture(e.pointerId);}catch{}
  pad.hidden=false;drawShapeControls();});
 b.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;
  if(e.pointerType==='mouse'&&e.buttons===0){end(e);return;}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)drag.moved=true;
  if(drag.moved)setDot({x:drag.from.x+dx/SPIN_REACH,y:drag.from.y+dy/SPIN_REACH});});
 // The big ball goes whichever way the drag ends: the ball's own up or
 // cancel, its losing the pointer, an up anywhere, a touch end with no
 // fingers left, the window losing focus -- the owner found it stuck on the
 // screen (16 November 2026), as the stroke pad was.
 function end(e){if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;if(!drag.moved&&e?.type==='pointerup')setDot({x:0,y:0});drag=null;pad.hidden=true;}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,end);
 addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id&&e.target!==b)end(e);},{capture:true});
 addEventListener('touchend',e=>{const was=drag;if(!e.touches.length&&was?.type==='touch')setTimeout(()=>{if(drag===was)end(null);},80);},{capture:true});
 addEventListener('blur',()=>end(null));
 // A keyboard (Enter or Space on the focused ball) centres it, as a tap does.
 b.addEventListener('click',e=>{if(e.detail===0)setDot({x:0,y:0});});
}
// THE LIE, before every shot and for every way of playing:
// the surface the ball sits on and what it costs. In the shot controls for the
// Swing Meter, and in the monitor window -- where it says when the round has the
// monitor penalty switched off.
function drawLie(){
 if(!course||!round)return;
 const lie=currentLie(),f=onMat()?1:lieFactor(lie);
 const name=onMat()?'Mat':surfaceLabel(lie);
 // Grass takes a wedge's spin as well (the flyer, swing-meter.js `lieSpin`).
 const cost=f<1?`${name} · −${Math.round((1-f)*100)}% ball speed${LIE_SPIN.loss[lie]?' · wedges spin less':''}`:`${name} · full ball speed`;
 const meter=$('lieReadout');
 // A tree in the way rides on the same line, after the lie (findTreeWay).
 const way=treeWayText(treeWay);
 if(meter){meter.innerHTML=`<span>LIE</span> ${escape(cost)}${way?` <b class="tree-way ${way.kind}">${escape(way.text)}</b>`:''}`;meter.classList.toggle('penalty',f<1);meter.dataset.treeWay=way?way.kind:'';}
 const mon=$('monLie');
 if(mon){const off=f<1&&!round.monitorLie;mon.innerHTML=`<span>LIE</span> ${escape(off?`${name} · no penalty (switched off)`:cost)}`;mon.classList.toggle('penalty',f<1&&!off);}
}
// THE SWING PAD, opened and closed, moved and kept (see *The pull and push,
// wired*). `padOpen` is the golfer's choice, kept on this device; whether the
// pad SHOWS also asks the swing box (`drawSwingPad`): it goes with the box --
// a launch monitor armed, a hole finished, a menu up -- and comes back with it.
// v2 (16 November 2026): a phone's pad opens at the foot now, so the places
// kept by v1 -- under the old swing box -- are let go once.
const PAD_KEY='fairway-swing-pad-v2';
// How long the pad stays after a shot, ms. PLACED.
const PAD_LINGER=1000;
let padOpen=false,padGeo=null,padCloseTimer=0;
function padPrefs(){try{const v=JSON.parse(localStorage.getItem(PAD_KEY)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}}
function savePadPrefs(v){try{localStorage.setItem(PAD_KEY,JSON.stringify({...padPrefs(),...v}));}catch{}}
const padWay=()=>innerWidth>innerHeight?'wide':'tall';
function setPadOpen(on){
 clearTimeout(padCloseTimer);
 if(!on&&swing?.kind==='stroke')cancelSwing();
 padOpen=!!on;savePadPrefs({open:padOpen});drawSwingPad();
}
// Where the pad goes: where it was left for this way of holding the screen,
// else at the left, high (the right holds the tool column and the map, and
// the swing box's report is below; the first smoke pictures had the pad over
// each); always wholly on screen. On a phone the foot of the screen is cleared
// for it (`pad-up`), so there it opens at the foot, by the thumb (the owner,
// 16 November 2026). PLACED: 16 px clear of the edge.
function placeSwingPad(){
 const el=$('swingPad');if(!el)return;
 const g=padSize(innerWidth,innerHeight);
 if(!padGeo||g.width!==padGeo.width||g.height!==padGeo.height){
  padGeo=g;const area=$('swingArea');area.style.width=g.width+'px';area.style.height=g.height+'px';
  // The strike line, aim line and full pull, readable by the smoke journeys.
  Object.assign(area.dataset,{x0:g.x0,y0:g.y0,full:g.fullPx});
  for(const id of ['strokePad','strokeCue']){const s=$(id);s.setAttribute('viewBox',`0 0 ${g.width} ${g.height}`);s.setAttribute('width',g.width);s.setAttribute('height',g.height);}
  cueKey='';
 }
 const saved=padPrefs()[padWay()],w=el.offsetWidth||g.width,h=el.offsetHeight||g.height+34;
 const x=saved?.x??16,y=saved?.y??(phoneScreen()?innerHeight-h-16:Math.max(8,Math.round(innerHeight*.14)));
 movePad(x,y);
}
function movePad(x,y){
 const el=$('swingPad'),w=el.offsetWidth||padGeo.width,h=el.offsetHeight||padGeo.height+34;
 el.style.left=Math.round(clamp(x,0,Math.max(0,innerWidth-w)))+'px';el.style.top=Math.round(clamp(y,0,Math.max(0,innerHeight-h)))+'px';
}
// Whether the pad shows, and whether it waits; checked every frame (`padKey`),
// since what decides it changes many ways.
// It steps aside for anything opened over the round -- the tools tray, a
// sheet, the big map, the keys, the shot list -- since it sits above all of
// #app (the first phone run had it over the tools tray's Sim drop).
const padShows=()=>{const box=$('swingMeter'),open=id=>$(id)&&!$(id).hidden;
 return padOpen&&appMode==='play'&&!!box&&!box.hidden&&!armed&&!panel&&!tour&&!aimViewOpen&&view?.config?.mode!=='free'&&!$('world').classList.contains('exploring')&&!$('app').classList.contains('rh-paused')
  &&!['toolsTray','drawer','keysHelp','shotList','menuDrop','versionNotice','leaveNotice','clockPop'].some(open);};
let padKey='';
// Shown or not, the Shot button's state, and the pad redrawn.
function drawSwingPad(){
 const el=$('swingPad');if(!el)return;
 const show=padShows();
 // On a phone the foot of the screen is the pad's alone while it shows
 // (round-phone.css *THE SWING PAD ALONE AT THE FOOT*).
 if(el.hidden===show){el.hidden=!show;$('world').classList.toggle('pad-up',show);if(show)placeSwingPad();}
 // Not able to swing just now (a ball in the air, another golfer's monitor
 // shot): the pad stays, dimmed, showing the last path.
 const waiting=show&&!swing&&!canSwing();
 el.classList.toggle('waiting',waiting);padKey=`${show}${waiting}`;
 const b=$('shotButton');if(b){b.setAttribute('aria-pressed',String(padOpen));b.classList.toggle('on',padOpen);}
 drawStroke();
}
function bindSwingPad(){
 const el=document.createElement('section');el.id='swingPad';el.className='swing-pad';el.hidden=true;el.setAttribute('aria-label','Swing pad');
 el.innerHTML='<div class="spd-head" id="swingPadHead" title="Drag to move the pad"><span class="spd-grip" aria-hidden="true"></span><b id="swingPadRead">SWING</b><button type="button" class="spd-close" id="swingPadClose" aria-label="Close the swing pad">✕</button></div><div class="spd-area" id="swingArea"></div>';
 document.body.append(el);
 for(const id of ['strokePad','strokeCue']){const s=document.createElementNS(SVGNS,'svg');s.id=id;s.setAttribute('class','stroke-pad');s.setAttribute('aria-hidden','true');$('swingArea').append(s);}
 const area=$('swingArea'),head=$('swingPadHead');
 $('swingPadClose').addEventListener('click',()=>setPadOpen(false));
 // MOVING IT: drag the header; kept for this way of holding the screen.
 let move=null;
 head.addEventListener('pointerdown',e=>{if(e.target.closest('button')||swing||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();
  const r=el.getBoundingClientRect();move={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top};try{head.setPointerCapture(e.pointerId);}catch{}el.classList.add('moving');});
 head.addEventListener('pointermove',e=>{if(move&&e.pointerId===move.id)movePad(e.clientX-move.dx,e.clientY-move.dy);});
 const stopMove=e=>{if(!move||(e.pointerId!=null&&e.pointerId!==move.id))return;move=null;el.classList.remove('moving');
  savePadPrefs({[padWay()]:{x:parseFloat(el.style.left)||0,y:parseFloat(el.style.top)||0}});};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])head.addEventListener(type,stopMove);
 // SWINGING IN IT: a press anywhere in the drawing area starts a stroke. A
 // second finger is ignored -- unless the first has gone quiet (its lift was
 // lost), when it takes over.
 area.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();
  if(swing?.kind==='stroke'&&!swing.pad&&e.pointerId!==swing.pointer){if(e.timeStamp-swing.seenAt<400)return;cancelSwing();}
  if(swing)return;
  const r=area.getBoundingClientRect();
  if(!beginStroke(e.timeStamp,e.clientX-r.left,e.clientY-r.top,{pointer:e.pointerId,pointerType:e.pointerType}))return;
  try{area.setPointerCapture(e.pointerId);}catch{}
 });
 area.addEventListener('pointermove',strokeMoveEvent);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(type,strokeUp);
 // THE BACKSTOPS for a lift the pad never hears about (see `strokeUp`).
 addEventListener('pointerup',strokeUp,{capture:true});addEventListener('pointercancel',strokeUp,{capture:true});
 addEventListener('touchend',e=>{if(e.touches.length)return;
  // After the pointer's own up has had its chance to carry the last sample --
  // and only for the stroke that was under way when the fingers left: the tap
  // that opens the pad must not end a stroke begun in the next 80 ms (the
  // phone journeys' first run).
  const was=swing;if(was?.kind!=='stroke'||was.pad||was.pointerType!=='touch')return;
  setTimeout(()=>{if(swing===was)strokeUp(null);},80);},{capture:true});
 addEventListener('blur',()=>{if(swing?.kind==='stroke'&&!swing.pad)strokeUp(null);});
 // The Shot button.
 // Swing CLOSES the pad only when it is on screen. Open but hidden for a
 // moment (a panel, the flight's hand-over), a press used to flip it shut,
 // and nothing came up until a second press -- the smoke harness's
 // surprise-round caught it after an out-of-bounds re-tee (17 November 2026).
 $('shotButton')?.addEventListener('click',()=>setPadOpen(!(padOpen&&padShows())));
 padOpen=!!padPrefs().open;placeSwingPad();
 // A screen turned or resized: a stroke on a pad that changes size under it is
 // no stroke.
 addEventListener('resize',()=>{const g=padSize(innerWidth,innerHeight);
  if(swing?.kind==='stroke'&&padGeo&&(g.width!==padGeo.width||g.height!==padGeo.height))cancelSwing();
  if(!$('swingPad').hidden)placeSwingPad();drawStroke();});
}
function bindSwingInput(){
 bindSwingPad();
 bindSpinBall();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelSwing();});
 // The words under the swing box say Tap or Click by the screen, which can change.
 addEventListener('resize',()=>drawMeter(performance.now()));
}
function setAimPoint(point){
 touchAim();rangePlaced=aimTurned=true;
 aimRange=Math.max(.05,Math.hypot(point.x-round.position.x,point.z-round.position.z));
 aim=Math.atan2(point.x-round.position.x,point.z-round.position.z)*180/Math.PI;
 updateAim();view.setCamera(round.position,aim);
}

// NUDGING THE AIM, for a thumb. Tapping the course aims wherever the finger
// lands, and at 200 yards a fingertip covers several yards of fairway -- so on
// a phone a tap got you close and nothing got you exact. The aim pad and the
// aim arrows finish the job in steps small enough to matter: half a degree a
// tap, under two yards sideways at 200, and a yard further or shorter. Held,
// they sweep. For a putt "further" is the putt's length: the aim circle is the
// length the Swing Meter's target asks for, as it is for a monitor putt.
const AIM_TAP_DEGREES=.5,AIM_TAP_YARDS=1;
// HELD UP OR DOWN WITH A MONITOR ARMED, the aim point walks further or shorter
// -- by hand those keys are power, which a monitor shot ignores, so with one
// armed they were doing nothing a player could see. The walk is a share of the
// distance a second (15%, never under 2 yd/s) so a putt creeps and a drive
// strides, and it quickens to four times that over a second and a half of
// holding. Placed numbers, chosen to feel right, not measured from anything.
let reachHeldFor=0;
// When the aim was last moved by the player, for the two labels to take turns.
// Only input moves it -- a new turn setting up its own aim does not -- so the
// pin's distance is what a player sees on arriving at the ball. How long the
// aim label stays after the last touch is placed, not measured.
let aimTouchedAt=-Infinity;
// A NEW HOLE STARTS QUIET (the owner, 18 October 2026, replacing round 13's
// aim point first): no distance to the pin and no aim point while the box
// naming who is up is on screen, then the distance to the hole fades in.
// Quiet from the moment the hole is set up, while the loading screen is up,
// while the turn box shows, and -- if that box has not come yet -- for up to
// HOLE_QUIET_WAIT after the loading screen goes (PLACED: the box waits for a
// hole-out banner, so it can come late; past that the distances show).
let holeQuietKey='',holeQuietFrom=null,turnFlashHole='';const HOLE_QUIET_WAIT=3000;
// WHETHER THE GOLFER HAS PLACED THE CIRCLE this turn: its distance (a click,
// ↑ ↓, the pad, the distance box) or its direction (← →). Changing club moves
// a circle nobody placed to the new club's carry down the fairway; one placed by
// hand stays, and the target marker moves instead (spec 4).
let rangePlaced=false,aimTurned=false;
// How long the aim point's label stays after the aim last moved, before it
// fades and the pin's takes its turn: 3 s (owner, 20 October 2026; it was 1 s,
// gone before it could be read). PLACED.
const AIM_LABEL_HOLD=3000;
function touchAim(){aimTouchedAt=performance.now();}
function walkReach(dir,dt){
 reachHeldFor+=dt;rangePlaced=true;
 const c=clubs[$('club').value],yards=(aimRange??c.carry*YARD)/YARD;
 const rate=Math.max(2,yards*.15)*(1+3*Math.min(1,reachHeldFor/1.5));
 aimRange=clamp(yards+dir*rate*dt,.1,2000)*YARD;
}
function canNudgeAim(){return appMode==='play'&&!flight&&!dropState&&!round.holeComplete&&!round.scrambleSelection&&view.config.mode!=='free';}
function nudgeAim(side,taps){
 if(!canNudgeAim())return;
 aim+=aimDelta(side,taps*AIM_TAP_DEGREES);touchAim();aimTurned=true;updateAim();view.setCamera(round.position,aim);
}
function nudgeReach(dir,taps){
 if(!canNudgeAim())return;
 const c=clubs[$('club').value],current=aimRange??c.carry*YARD;
 // Inside twenty yards the step is a foot rather than a yard, and the target may
 // come right up to the ball: every putt is aimed by distance now.
 rangePlaced=true;const fine=current<20*YARD,step=fine?1/3:AIM_TAP_YARDS;
 aimRange=clamp(current/YARD+dir*taps*step,.1,2000)*YARD;touchAim();updateAim();
}
// HOLD TO SWEEP. The press itself is one tap, so a quick tap is always exactly
// one step. Held past a moment, it repeats at a rate that climbs from three
// taps a second to twenty-four, so a short hold is still a fine adjustment and
// a long one crosses the fairway. Pointer events, so a finger and a mouse
// behave alike; a keyboard press on the focused button arrives as a click with
// no pointer behind it (`detail` 0) and counts as one tap, and a pointer's own
// click is ignored because its press already stepped.
function holdToRepeat(button,step){
 let frame=0,started=0,last=0;
 const stop=()=>{cancelAnimationFrame(frame);frame=0;};
 const loop=now=>{
  const held=(now-started)/1000;
  if(held>.35)step(Math.min(24,3+14*(held-.35))*(now-last)/1000);
  last=now;frame=requestAnimationFrame(loop);
 };
 button.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();stop();step(1);started=last=performance.now();
  try{button.setPointerCapture(e.pointerId);}catch{}
  frame=requestAnimationFrame(loop);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,stop);
 button.addEventListener('click',e=>{if(e.detail===0)step(1);});
 // A long press on Android opens a context menu, which would end the sweep.
 button.addEventListener('contextmenu',e=>e.preventDefault());
}

// THE BIG MAP. The map is where aiming is precise -- it is drawn from above,
// to scale, and nothing stands in front of the target -- but on a phone it is
// a 104 px thumbnail. This lays the same canvas over the course, as large as
// the screen allows, where a tap aims (or places a drop, or flies, whatever
// the map does at that moment) and two fingers zoom. Everything else about the
// map is untouched: it is still the one canvas, drawn by the one function.
let aimViewOpen=false;
function setAimView(on){
 on=!!on;if(on===aimViewOpen)return;aimViewOpen=on;
 $('world').classList.toggle('aim-view',on);
 $('mapExpand').setAttribute('aria-pressed',String(on));
 // Fitted both ways. A zoom picked on the big map means nothing on a
 // thumbnail, and the big map should open on the whole hole.
 resetMapNav();
 if(on)$('aimViewHint').textContent=dropState?'Tap to place the ball · pinch to zoom'
  :['free','overview'].includes(view.config.mode)?'Tap to fly there · pinch to zoom':'Tap to aim · pinch to zoom';
 // The big screen's foot names the same thing as a key chip (frame c-bigmap).
 if(on)$('aimViewClick').textContent=dropState?'Place the ball':['free','overview'].includes(view.config.mode)?'Fly there':'Aim here';
 updateExplorer();drawRoundHud();
}

// THE ROUND'S WEATHER SEED (piece 2, step C5; stroke-wind.js
// `roundWeatherSeed`, PLACED): the course's seed (an endless run's own) with
// the round's own id, so a course does not have the same weather every time
// and every copy of one round -- a guest built from the host's record, a
// resumed save -- agrees. A friend playing a challenge in the challenger's own
// weather choice meets the challenger's fronts (the code's `weatherRound`).
// '' when steady.
const weatherRival=()=>{const r=activeRival();return r?{weather:r.rules.weather,round:r.rules.weatherRound}:null;};
function weatherSeed(weather=settings.weather,rival=weatherRival()){
 return roundWeatherSeed({weather,courseSeed:round.endless?round.seed:settings.seed,roundId:round.uid,rival});
}
// The id whose weather this round plays, for a friend's challenge code
// (rival.js `rulesOf`): the challenger's when this round plays theirs.
function weatherRoundId(){
 const r=weatherRival(),s=weatherSeed();
 return r&&s.endsWith('|'+r.round)?r.round:round.uid;
}
// THE GROUND THIS HOLE PLAYS ON (piece 2, step C4): the round's conditions
// a step or two softer when its weather has wet the hole (wet-play.js). The
// wetness is the seed's and the hole's alone (weather.js). `weather` is the
// rules' (a friend's replay passes the challenger's, with the challenger's
// seed); the hole is the stroke key's (default the round's), so once C5c
// flies a remote shot on its message's key its ground and wind cannot
// disagree. With weather off -- a steady round (every round today), the
// range, a practice challenge, a tour event (Q6) -- it returns `turf` itself.
// THE ONE PLACE A ROUND'S GREEN SPEED IS READ (a wet green putts a little
// slower, 5 December 2026): the putt's roll (`flyShot`), the putt meter's full
// length and the blue stop (`swingContext`, `drawTarget`'s key), a friend's
// replay and a computer golfer's putt read all take it; tests/turf-wiring
// fails on any other read of `settings.turf` for a round's ball.
// Kept from the last ask (the putt meter and the blue stop ask every frame):
// the same conditions, seed and hole give back the same object, never worked
// out again. `var`, as windMemo is: asked before this line has run.
var turfMemo=null;
function holeTurf({turf=settings.turf,weather=settings.weather,key,seed}={}){
 if(!weatherOn({weather,range:rangeMode,challenge:!!challenge,event:!!round.event}))return turf;
 const s=seed??weatherSeed(weather),hole=(key??strokeKey(round)).hole,holes=round.endless?undefined:round.holes,m=turfMemo;
 if(m&&m.turf===turf&&m.s===s&&m.weather===weather&&m.hole===hole&&m.holes===holes)return m.out;
 const out=wetTurf(turf,holeWetness({seed:s,weather,hole,holes}));
 turfMemo={turf,s,weather,hole,holes,out};return out;
}
// THE WIND A STROKE IS PLAYED IN (piece 2, step C5c): the one place a round's
// wind is read. Every reader -- the flight, a friend's replay, plays like, the
// opening aim, the blue stop, the wind chip's number and arrow, the pause line,
// the computer golfers' and the caddie's plans -- asks it, with the stroke's
// key (weather.js `shotKeyOf`: hole, seat, stroke; a remote shot its MESSAGE's
// key), so the wind shown before the swing is the wind the ball flies in.
// With weather off -- a steady round (every round today), the range, a
// practice challenge, a tour event -- it returns `settings` ITSELF, so every
// reader reads `settings.wind` and `settings.windDirection` exactly as it did:
// the only new work is `weatherOn`'s comparison. With weather on, the answer
// is kept for its key (the arrow asks every frame).
// tests/wind-wiring.test.mjs holds every reader to it.
// Function declarations and a `var`, so a HUD drawn before this line is
// reached at start-up finds them (no temporal dead zone).
var windMemo=null;
function weatherHere(weather=settings.weather){return weatherOn({weather,range:rangeMode,challenge:!!challenge,event:!!round?.event});}
function windFor(key,{weather=settings.weather,seed}={}){
 if(!weatherHere(weather))return settings;
 key??=strokeKey(round);
 const s=seed??weatherSeed(weather),holes=round.endless?undefined:round.holes;
 const k=`${s}|${weather}|${key.hole}|${key.seat}|${key.stroke}|${holes}|${settings.wind}|${settings.windDirection}`;
 if(windMemo?.k!==k)windMemo={k,w:strokeWind({seed:s,weather,on:true,key,base:settings,holes})};
 return windMemo.w;
}
// The same as a vector in the hole's own frame, as the ball model takes it.
function windAt(key,o){return localWind(windFor(key,o),course.rotation);}
// THE ROUND'S WIND (piece 2, step C6, build step 1; stroke-wind.js
// `roundWind`): `wind` and `windDirection` are the round's play keys, written
// into its settings ONCE, here, where a round is made -- beside every `new
// Round` that starts one (tests/round-wind-wiring.test.mjs) -- and never in
// `settleSettings`, which runs again mid-round. An ordinary round: Light, from
// a bearing drawn from the course's seed (an Endless run's own) and the
// round's id, so every round on a course meets its own. `fixed`, for a mode
// that keeps it (the plan's section 2, PLACED): practice challenges, the
// challenge of the week and the studio's preview today's 4 mph toward 65
// degrees (`STEADY_WIND`); the range none (`RANGE_WIND`); a tour event its
// course's; a friend's challenge the challenger's; the course of the week the
// week's bearing (`{week:true}`); the lab's course what it was handed. A round
// carried whole -- a resumed save, a guest's copy of the host's, an Endless
// hole after the first -- keeps the numbers it carries and is not minted.
function mintWind(s,r,fixed={}){return Object.assign(s,roundWind({courseSeed:r.endless?r.seed:s.seed,roundId:r.uid,...fixed}));}
// THE SKY BY THE HOLE (piece 2, C5f; stroke-wind.js `holeSky`, weather.js
// `roundRains`): the hole's cover, wetness and rain from the round's own
// weather seed, and whether the round can rain at all. With weather off both
// are exactly today's ({0, 0, 0}, false).
function skyForHole(){
 return holeSky({seed:weatherSeed(),weather:settings.weather,on:weatherHere(),hole:round.hole,holes:round.endless?undefined:round.holes});
}
function roundRainsNow(){
 return weatherHere()&&roundRains({seed:weatherSeed(),weather:settings.weather,holes:round.endless?undefined:round.holes});
}
// THE FORECAST CARD (piece 2, C6; stroke-wind.js `roundForecast`): at the
// first tee once a round is made, for a guest too; a swing or a tap puts it
// away, and the pause screen keeps its lines. Never in a practice challenge
// or on the range (PLACED).
function forecastNow(){
 return roundForecast({weather:settings.weather,on:weatherHere(),seed:weatherSeed(),holes:round.endless?undefined:round.holes,base:windOf(settings),from:round.hole,challenge:!!challenge,range:rangeMode});
}
function showForecast(){
 const f=forecastNow();let el=$('forecastCard');
 // Only a round in weather gets the card (`card`); a Settled one has its
 // wind on the chip and its one line on the pause screen.
 if(!f?.card||appMode!=='play'){if(el)el.hidden=true;return;}
 if(!el){el=document.createElement('div');el.id='forecastCard';el.className='fc-card';el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label','Today’s weather: tap to play');
  el.onclick=hideForecast;el.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();hideForecast();}};$('world').append(el);}
 setHtml(el,`<h3 class="fc-title">${escape(f.title)}</h3>${f.lines.map(l=>`<p class="fc-line">${escape(l)}</p>`).join('')}<p class="fc-foot">${matchMedia('(pointer: coarse)').matches?'TAP TO PLAY':'SWING OR TAP TO PLAY'} · ALSO ON THE PAUSE SCREEN</p>`);
 el.hidden=false;
}
function hideForecast(){const el=$('forecastCard');if(el)el.hidden=true;}
// The wind in a word for the chip and the pause line: the course's own number
// untouched when steady, whole miles an hour when the weather moved it.
function windMph(w){return w===settings?settings.wind:Math.round(w.wind);}
// THE BALL FLOWN for a shot struck from here: the one place a round's shot is
// simulated, so a flight worked out ahead is the same flight. `key` is the
// stroke's (taken at the swing; a remote shot's from its message).
function flyShot(shot,lie,c,key){
 return simulateShot(shot,course,{wind:windAt(key),altitude:course.bio.altitude,temperature:course.bio.temperature,turf:holeTurf({key}),
  // Only when they are actually standing lit on the course. The whole
  // floodlight group is hidden when the lights are down, and a ball stopping
  // dead against a mast nobody can see is worse than one flying through it.
  poles:view.floodlit?view.poles:null,
  // This hole's flagstick is in unless the ball is on the green (setPinOut) or
  // the putter is in hand (liftFlag): exactly when it is drawn standing.
  flagsticks:{current:lie!=='green'&&c.code!=='PT'},
  // LEAVES slow or stop the ball (leaves.js, 1 December 2026), seeded by the
  // shot's own numbers: not on the range, not in a practice challenge, never a putt.
  leaves:leavesFor({range:rangeMode,challenge:!!challenge,putt:lie==='green'||c.code==='PT'})});
}
// A COMPUTER GOLFER'S FLIGHT, FLOWN AHEAD (18 November 2026): its shot is
// known for the whole pre-shot moment, so the ball is flown in one frame of
// it and the shot camera planned in the next, and the strike's own frame does
// neither -- on Ultra those two, in the strike's frame, were most of the
// long frames a computer golfer added (RESEARCH *Frame rate with computer
// golfers*). The shot is built as takeShot builds it; takeShot uses the
// flight only if its own shot is exactly this one, and flies it otherwise.
// Strikes that used the flight flown ahead, and that flew their own (lab.state).
const cpuFlownAhead=[0,0];
function preflyComputerShot(s,key){
 const c=clubs[s.club],lie=course.surface(round.position.x,round.position.z),factor=onMat()?1:lieFactor(lie);
 if(!c)return null;
 const shot=gridShot({origin:{...round.position},aim:s.aim,...s.launch,...(factor<1?{lie:{surface:lie,factor,before:s.before}}:{})});
 const pre={course,shot,floodlit:!!view.floodlit,key:strokeKey(round)},hole=course;
 requestAnimationFrame(()=>{if(cpuTurnKey!==key||course!==hole)return;try{pre.result=flyShot(shot,lie,c,pre.key);}catch{return;}
  requestAnimationFrame(()=>{if(cpuTurnKey!==key||course!==hole||!pre.result)return;pre.tv=shotCameraPlan(pre.result,course);});});
 return pre;
}
function takeShot(data=null,struck=null){
 // A hole's introduction never holds a shot up: it ends first, cutting to the
 // address view (hole-intro.js).
 endIntro('shot');
 if(appMode!=='play'||tour||flight||dropState||view.config.mode==='free'||round.holeComplete||round.scrambleSelection||round.relief||round.finished||!$('versionNotice').hidden)return false;
 // A swing puts the forecast card away (the pause screen keeps it).
 hideForecast();
 // A SHOT FROM ANOTHER MACHINE (online play): {shot, club, typed}, already on
 // the grid and flown exactly as it was there -- a guest's on the host, which
 // the referee has ruled on (onlineHostShot), and any golfer's on a guest
 // (onlineWatch). Nothing of this machine's swing, monitor or bag goes into it.
 const remote=struck?.remote||null;
 // Online, only the seats this machine plays are struck from it.
 if(!remote&&!seatHere(round.active))return false;
 // SPACE and the gamepad still reach this while the lab is open, and the lab's
 // controls are hidden -- so a manual shot would fire from a club, aim and power
 // the user cannot see. `data` is the launch-monitor path and stays open,
 // because that is a real ball and the lab exists to watch real balls.
 if(!data&&!remote&&armed){toast('The launch monitor is armed. Disarm it to use manual controls.');return false;}
 // A manual shot comes only from a struck pull and push (`releaseSwing`).
 if(!data&&!struck)return false;
 // A computer golfer's turn is its own: no swing or monitor ball of a
 // person's is taken for it, and its own shot only on its turn.
 if(!remote&&isComputer(round.player)!==!!struck?.cpu)return false;
 if($('caddieLine'))$('caddieLine').hidden=true;
 if(remote)aim=remote.shot.aim;
 closePanel();const c=remote?remote.club:clubs[$('club').value],from=remote?remote.shot.origin:round.position,lie=course.surface(from.x,from.z);
 // THE LIE: rough, semi-rough and sand cost ball speed, and grass costs a
 // high-spinning shot spin (the flyer), by one table, for every golfer. The Swing Meter has already taken
 // it off its swing (swing-meter.js). A MONITOR'S MEASURED BALL SPEED is
 // multiplied by the same share unless the round switches that off -- and the
 // measured number is kept beside the one played, so it is shown and recorded
 // exactly as sent, with the penalty in red (shot-data.js). Launch, direction
 // and axis are never touched. The range and the lab's typed shots are
 // played off the mat. PROJECT_HANDOFF *The simulator never invents ball data*.
 const factor=onMat()?1:lieFactor(lie);let launch,lieRecord=null;
 if(data)({launch,lie:lieRecord}=monitorLie(data,lie,{on:round.monitorLie,range:onMat()}));
 else{launch=struck.shot;if(factor<1)lieRecord={surface:lie,factor,before:struck.before};}
 // ON THE GRID (rival.js `gridShot`, 20 October 2026): every number the ball is
 // flown on is rounded first -- to 0.01 m/s, 0.01 degree, 0.001 degree of aim,
 // 1 rpm, 1 mm -- so a friend's challenge can carry the shot exactly and fly it
 // again. Far finer than a monitor reports (0.1 mph is 0.045 m/s), so nothing
 // shown changes and no ball data is invented.
 const shot=remote?remote.shot:gridShot({origin:{...round.position},aim,...launch,...(lieRecord?{lie:lieRecord}:{})});
 // A computer golfer's flight, flown ahead in its pre-shot moment
 // (`preflyComputerShot`), is this one only if it is this exact shot.
 // THE STROKE'S KEY, taken here at the swing (piece 2, step C5c) and kept with
 // the shot: the wind it is flown in, the ground it lands on and the stroke a
 // friend's challenge logs are all this one key. A remote shot brings its
 // message's (onlineWatch, onlineHostShot), so a guest whose round lags still
 // flies it in the wind it was struck in.
 const key=remote?.key??strokeKey(round);
 const pre=struck?.flown,ahead=pre?.result&&pre.course===course&&pre.floodlit===!!view.floodlit&&JSON.stringify(pre.shot)===JSON.stringify(shot)&&(!weatherHere()||JSON.stringify(pre.key)===JSON.stringify(key));
 const result=ahead?pre.result:flyShot(shot,lie,c,key);result.puttStroke=lie==='green';if(struck?.cpu)cpuFlownAhead[ahead?0:1]++;
 latest={shot,result,player:round.player.name,typed:!!data};priorShot=lastShot;lastShot={...latest,hole:round.hole,key,flownWind:(w=>({wind:w.wind,windDirection:w.windDirection}))(windFor(key)),putting:lie==='green',aim,club:c.label,kind:c.kind,aimAt:aimPoint?{x:aimPoint.x,z:aimPoint.z}:null,aimDist:aimRange};shotInputs.set(`${round.uid}:${round.hole}:${round.active}`,data||remote?.typed?'monitor':'meter');setTreeWay(null);flight={result,elapsed:0,index:0,origin:shot.origin,record:lastShot,tv:ahead&&pre.tv?pre.tv:shotCameraPlan(result,course)};const struckWhat=view.hitEffects(shot.origin,aim,lie,shot.speed,c.kind==='putter'||c.code==='PT',c.kind,c.code);addMark(scarOf(struckWhat,{hole:marksHole(),shot:marksShot(lastShot),at:shot.origin,aim}));gameAudio?.strike({kind:c.kind,ballMs:shot.speed,monitor:!!data});lastShot.pinOut=lie==='green'||c.code==='PT';lastShot.poles=!!view.floodlit;showLiveResult();view.setTrail([]);view.aimLine.visible=false;view.aimRing.visible=false;updateHUD();
 onlineStruck({shot,club:c,typed:!!data||!!remote?.typed,remote});
 return true;
}
function finishShot(){
 if(!flight)return;if(flight.replay){const replay=flight;flight=null;Object.assign(view.config,replay.camera);view.setHole(worldHole(round.hole),true);view.setPutting(round.putting);view.setBall(round.position);view.aimLine.visible=true;view.trackingBall=false;view.config.mode=playCameraMode(view.config.mode,course,round.position);updateAim();view.setCamera(round.position,aim,true);showStandingResult();updateExplorer();updateHUD();
  // A replay watched while a scramble team is choosing its ball goes back to the
  // choice -- the camera behind the candidate on show, no aim line -- rather than
  // the ordinary play view the lines above restore.
  if(round.scrambleSelection)showPick();
  // And a replay watched while a ball waits for relief goes back to the choice.
  if(round.relief&&reliefList.length)showRelief();
  return;}
 // Leaving the whole-shot view, the camera FLIES on to the next shot rather than
 // cutting there: the owner asked for the review to come and go smoothly.
 const fromReview=flight.reviewed?{eye:view.camera.position.clone(),look:view.look.clone()}:null;
 // The pitch marks a skipped flight's walk never reached (the same ids).
 layShotMarks(flight);
 const result=flight.result;flight=null;drawPanelState();drawStrokeReport();
 if(cpuShooting)afterComputerShot(result);
 // The tracer has had the whole flight and the settle hold to be looked at. It
 // goes now rather than hanging over the next shot, and is kept for the summary.
 pushTrail(result.points,round.active,!!result.puttStroke);view.setTrail([]);view.setBall(result.end);
 if(challenge){view.aimLine.visible=true;view.trackingBall=false;challengeShot(result);sendPlayer();return;}
 // THE LAB RECORDS TOO. It shares the range's player card, its Shot data chip
 // and its shot list, and a chip that offers a list and then shows an empty one
 // is worse than no chip. It does NOT take the early return below: the lab
 // plays a real one-hole round on the practice green, so the round half still
 // has to run. Tracers are deliberately not drawn for it -- the lab's shots are
 // putts and short approaches onto one green, and fifty lines across it would
 // cover the thing being watched.
 // The range never touches the round. No stroke is recorded, no hole can
 // complete, and nothing advances -- the ball goes back to the mat and the
 // tracers stay on the field so a session reads as a session.
 const before={seat:round.active,stroke:round.stroke,driver:lastShot?.kind==='driver',lie:course.surface(lastShot.shot.origin.x,lastShot.shot.origin.z)};
 if(rangeMode){
  recordRangeShot(result);recordProfileShot(result,before);rangeAfterShot(result);
  // The panel follows play unless a row has been pinned from the shot list.
  viewShot=null;drawShotViews();refreshDispersion();drawDispersionLegend();
  view.setShotHistory?.(visibleTrails());
  setUpRangeTurn();
  if(fromReview)view.flyCamera(round.position,aim,{from:fromReview});
  showRangeResult();if(hud1)nextShotCard();
  view.aimLine.visible=true;view.trackingBall=false;view.aimRing.visible=armed||$('club').value!=='putter';
  save();sendPlayer();
  return;
 }
 // THE SHOT, FOR A FRIEND'S CHALLENGE (rival.js): as it was flown, with what it
 // met and where it stopped. Not an endless run's: it has no card to send.
 if(!round.endless&&lastShot){if(shotLog.uid!==round.uid)shotLog={uid:round.uid,list:[]};recordShot(shotLog.list,{hole:round.hole,seat:round.active,...(weatherHere()?{stroke:(lastShot.key??strokeKey(round)).stroke}:{}),shot:lastShot.shot,end:result.end,flagstick:!lastShot.pinOut,poles:!!lastShot.poles});}
 // WHERE IT LAST CROSSED THE EDGE of the water or the boundary, found on the
 // ball's own path (relief.js). A ball stopped by a house that is out of bounds
 // never crossed the boundary line; the house is the edge, and it is where it
 // stopped.
 if(result.hazard)result.cross=crossingPoint(result.points,result.hazard==='Water'?(p=>course.surface(p.x,p.z)==='water'):(p=>outOfBounds(course,p.x,p.z)))||{x:result.end.x,z:result.end.z};
 result.onGreen=!result.hazard&&course.surface(result.end.x,result.end.z)==='green'&&greenDistance(course,result.end.x,result.end.z)<=0;
 // A GUEST'S BALL HAS LANDED ON ITS OWN SCREEN, and the host's round says
 // what it counted for (onlineApply, when the host's state comes): never
 // this machine's own reading of the same ball, which a lip or a mast seen
 // differently could change.
 if(online?.role==='guest'&&online.phase==='playing'){online.landing={result,before,fromReview,carded:cardedSeats()};view.trackingBall=false;online.follower.landed();return;}
 const carded=cardedSeats(),event=round.takeShot(result,course.pin);if(online?.role==='host'){onlineShotDone=true;onlineShotEvent=event;}takePathRelief(result);announceHoleOut(carded,{chipIn:!!result.holed&&!result.hazard&&before.lie!=='green'&&before.stroke>1});recordProfileShot(result,before);save();updateHUD();view.aimLine.visible=true;view.trackingBall=false;view.aimRing.visible=armed||$('club').value!=='putter';
 if(rangeMode)try{const R0=latest.result;
  // An approach is read by its carry and its run, not by a hop: `hopMm` is a
  // putting figure and on a 155 yard shot it reports the flight apex, which
  // read as a 26 metre hop the first time one was fired.
  labState={...labState,result:{...outcome(R0,course.pin,(x,z)=>course.height(x,z),BALL_R),
   carryYd:+(R0.carry/YARD).toFixed(1),rollYd:+((R0.total-R0.carry)/YARD).toFixed(1)}};}catch(e){console.warn('lab readout failed',e);}
 viewShot=null;drawShotViews();
 renderResult(event);
 if(round.holeComplete)showHoleCompletion();
 if(!round.holeComplete&&!round.scrambleSelection){setUpTurn();if(fromReview)view.flyCamera(round.position,aim,{from:fromReview});}
 // The last teammate has hit and the team now has a choice. `setUpTurn` is
 // skipped above because nobody is up, so the picker is opened here instead.
 if(round.scrambleSelection)beginPick();
 sendPlayer();
}
// Replays a recorded shot. Defaults to the last one, which is what the tools-tray
// button has always meant; the range shot list passes a row's own record so any
// shot in the session can be watched again.
//
// The record is the SHOT ITSELF, not a request to re-simulate it. Re-simulating
// from the five launch numbers would be exact -- the model has no randomness and
// wind is a pure function of settings, both measured -- but it reads the world as
// it is NOW, and on a range the green moves and the firmness changes. A replay
// that quietly shows a different roll than the one you hit is worse than no
// replay, so the trajectory that happened is the thing kept.
function replayShot(record=lastShot,label='LAST SHOT REPLAY'){
 stopTour();if(!record||flight||dropState)return;
 cancelAdvance();closePanel();closeShotList();const camera={...view.config};
 setTreeWay(null);flight={result:record.result,elapsed:0,index:0,replay:true,camera,aim:record.aim,origin:record.shot.origin,record};
 view.config.follow=true;view.setHole(worldHole(record.hole),true);flight.tv=shotCameraPlan(record.result,view.course);gameAudio?.strike({kind:record.kind,ballMs:record.shot.speed,monitor:!!record.typed});view.setPutting(round.putting);view.setBall(record.shot.origin);view.setCamera(record.shot.origin,record.aim,true);view.setTrail([]);view.hitEffects(record.shot.origin,record.aim,view.course.surface(record.shot.origin.x,record.shot.origin.z),record.shot.speed,record.kind==='putter',record.kind);view.aimLine.visible=false;view.aimRing.visible=false;view.lowerFlag?.();showLiveResult();$('flightLabel').textContent=label;updateExplorer();updateHUD();
}
// The friend's score on this hole, under the golfer's own (rival.js).
function rivalHoleLine(event){
 const r=activeRival(),t=r?.card?.[round.hole];
 if(!Number.isFinite(t)||!Number.isFinite(event.score))return '';
 return `<span class="hole-summary-rival">${escape(r.name)} made ${scoreText(t)} · ${event.score<t?'hole won':event.score>t?'hole lost':'halved'}</span>`;
}
// Strokes, what that is called, and how it moved the round -- the three things
// worth reading in the second after a ball drops.
function holeCard(event){
 const rel=Number.isFinite(event.score)?Math.round((event.score-holePar(course))*100)/100:0;
 const name=holeScoreName(event.score,holePar(course));
 const tint=parTint(rel,1);
 return `<div class="hole-summary">`
  +`<div class="hole-summary-score"><strong>${scoreText(event.score)}</strong><small>${event.score===1?'STROKE':'STROKES'}</small></div>`
  +`<div class="hole-summary-detail"><strong>${escape(name||'')}</strong><span>Par ${holePar(course)} · ${scoreText(event.puttingTotal)} ${event.puttingTotal===1?'putt':'putts'}</span>${rivalHoleLine(event)}</div>`
  +`<div class="hole-summary-par" data-side="${parSide(rel,1)}"${tint?` style="background:${tint}"`:''}>${parText(rel)}</div>`
  +`</div>`;
}
// THE HOLE-OUT BANNER. The moment a golfer's score for the hole is final, its
// name lands in the middle of the screen -- "Birdie", "+5" -- and lifts away
// again before the scorecard opens (HOLE_REVEAL_MS).
//
// It watches the CARD rather than the shot, because the card is the one thing
// every format agrees on: stroke and match play write a golfer's score when
// their ball drops or putts are awarded; a scramble writes the whole team's when
// a teammate holes or the team picks a lie that gets automatic putts. So the
// caller notes which seats were carded before the action, and whoever gained a
// score since is announced. Replays never write a card; the range never has one.
const cardedSeats=()=>round.cards.map(c=>Number.isFinite(c?.[round.hole]));
// SOUND (audio.js says when, sound.js says what). A shot's contacts come from
// simulateShot, plus the canopies it flew through and the cup if it dropped,
// sorted once per result and kept off the record's enumerable fields so a
// saved shot does not carry them.
let gameAudio=null,lastSoundScene=0;
function soundsOf(r,h){
 if(r._sounds)return r._sounds;
 const list=[...(r.contacts||[]),...canopyContacts(r.points||[],view.world?.trees||[],q=>h.toWorld(q),r.contacts||[])];
 // The cup's own rattle comes from the hole's contacts (cup.js); a ball that
 // slid in too gently to make one still gets the drop. Marked `made`: it
 // never shakes the flagstick (shot-moments stickShake).
 if(r.holed&&!list.some(c=>c.what==='cup'))list.push({t:r.time,what:'cup',speed:1,...r.end,made:true});
 list.sort((a,b)=>a.t-b.t);
 Object.defineProperty(r,'_sounds',{value:list});
 return list;
}
// Where a sound is, heard from the camera: how far, and how far across.
function heardFrom(c){
 const w=view.course.toWorld(c),cam=view.camera,e=cam.matrixWorld.elements,dx=w.x-cam.position.x,dy=(c.y??cam.position.y)-cam.position.y,dz=w.z-cam.position.z,d=Math.hypot(dx,dy,dz)||1;
 return {dist:Math.max(3,d),pan:clamp((dx*e[0]+dy*e[1]+dz*e[2])/d,-1,1)};
}
// THE FLIGHT'S SOUNDS play as the drawn ball reaches each contact. A jump of
// more than half a second -- a skip, a stalled frame -- plays nothing: every
// bounce at once is worse than silence.
function playFlightSounds(f,from){
 if(!gameAudio)return;const list=soundsOf(f.result,view.course);
 if(f.elapsed-from>.5){f.heard=list.findIndex(c=>c.t>f.elapsed);if(f.heard<0)f.heard=list.length;return;}
 f.heard??=0;
 while(f.heard<list.length&&list[f.heard].t<=f.elapsed){const c=list[f.heard++];if(c.t>=from-.05)gameAudio.contact(c,heardFrom(c));}
}
// THE FLIGHT'S MOMENTS (piece 5, parts 1 and 2a): sand thrown up, a splash, a
// plop, a puff of grass, as the drawn ball reaches each contact. Their OWN walk and cursor (`seen`),
// never the sounds': those stop at once with the sound off, and the picture
// must not. The same jump rule: more than half a second plays nothing.
// A ball meeting the flagstick, or dropping in with it in, shakes it
// (renderer shakeStick): the stick is in exactly when the attended pin below
// (the frame loop's liftFlag) leaves it standing.
const pinOutOf=r=>r?.pinOut??(r?.putting||r?.shot?.vla===0);
function showFlightMoments(f,from){
 const list=soundsOf(f.result,view.course);
 if(f.elapsed-from>.5){f.seen=list.findIndex(c=>c.t>f.elapsed);if(f.seen<0)f.seen=list.length;return;}
 f.seen??=0;
 while(f.seen<list.length&&list[f.seen].t<=f.elapsed){const n=f.seen,c=list[f.seen++];if(c.t<from-.05)continue;view.contactMoment(c);if(c.what==='flagstick'||c.what==='cup')view.shakeStick?.(c,{pinIn:!pinOutOf(f.record),from:f.origin});
  // A full approach landing on the green leaves its pitch mark (part 2b).
  if(!f.replay&&f.record?.key)addMark(pitchOf(c,{hole:`${round.uid}:${f.record.hole}`,shot:marksShot(f.record),n,pin:course.pin,putt:!!f.record.putting}));}
}
// The place: biome, wind, temperature, night, and how near the ball is to
// water -- the ball when there is one in play, the camera otherwise.
function updateSoundScene(){
 const w=view.world,h=view.course,cam=view.camera.position;
 const ball=flight?.at??(appMode==='play'&&round?.position?round.position:null);
 const at=ball&&h?h.toWorld(ball):{x:cam.x,z:cam.z};
 // The nearest water says how loud, which sound, and from which side.
 const water=nearestWater(w,at.x,at.z),e=view.camera.matrixWorld.elements,dx=water.x-cam.x,dz=water.z-cam.z,d=Math.hypot(dx,dz);
 // The round's wind (C6); the menu's hole, its own.
 gameAudio.setScene({biome:w.settings?.biome,wind:Number(windOf(menuBackdrop?w.settings:settings).wind)||0,tempC:h?.bio?.temperature??w.bio?.temperature,
  night:!!view.solar&&view.solar.elevation<-4,waterDist:water.dist,waterKind:water.kind,waterPan:d>1?clamp((dx*e[0]+dz*e[2])/d,-1,1):0});
}
// SKINS ON THE BANNER: the last golfer in decides the hole, so their banner
// says what came of it -- who won how many skins, in the winner's colour, or
// that a tie carried them on (on the last hole, that they go unclaimed).
function skinsBannerLine(){
 if(round.mode!=='skins'||!round.holeComplete)return '';
 const e=skins(round.cards,decidedHoles(round)).perHole[round.hole];if(!e)return '';
 const text=holeSkinLine(e,round.players.map(p=>p.name),round.hole,!round.endless&&round.hole+1>=round.holes);
 return `<span class="hole-out-skin">${e.winner!==null?`<i style="background:${playerColour(e.winner)}"></i>`:''}${escape(text)}</span>`;
}
let holeOutTimer=0,holeOutLeave=0,holeOutAt=-1e9;
function announceHoleOut(before,{chipIn=false}={}){
 const seats=round.players.map((_,i)=>i).filter(i=>!before[i]&&Number.isFinite(round.cards[i]?.[round.hole]));
 if(!seats.length)return;
 const seat=seats[0],score=round.cards[seat][round.hole],label=holeOutLabel(score,holePar(course));
 if(!label)return;
 gameAudio?.score(score,holePar(course));holeOutAt=performance.now();
 // Who, only when there is more than one golfer to tell apart. A scramble
 // score belongs to the team, so the team is named.
 const who=round.players.length<2?'':round.mode==='scramble'?`Team ${round.players[seat].team}`:round.players[seat].name;
 const tint=parTint(label.rel,1),el=$('holeOut'),cele=hud1?celebrationFor(score,holePar(course),{chipIn}):null;
 el.innerHTML='<canvas class="hole-out-ball" width="72" height="72" aria-hidden="true"></canvas>'+(who?`<span class="hole-out-who"><i style="background:${playerColour(seat)}"></i>${escape(who)}</span>`:'')
  +`<strong class="hole-out-name">${escape(cele?cele.name:label.name)}</strong>`
  +`<span class="hole-out-line">${scoreText(score)} ${score===1?'stroke':'strokes'} · Par ${holePar(course)}<b data-side="${label.side}"${tint?` style="background:${tint}"`:''}>${parText(label.rel)}</b></span>`
  +skinsBannerLine();
 // Restart the animation even when the banner is already up: hidden, reflow, shown.
 el.hidden=true;void el.offsetWidth;el.hidden=false;
 spinHoleOutBall(el.querySelector('.hole-out-ball'),seatLooks(seat).ball);
 // THE FLOURISH (Phase 6): the rarest the golfer has earned for this score,
 // over the cup, visual only.
 {const prof=profileOf(round.players[seat]),gir=prof?.rounds.find(e=>e.id===round.uid)?.card?.[round.hole]?.gir;
  const lv=prof?levelOf(prof.xp).level:1,id=prof&&flourishFor({score,par:holePar(course),chipIn},lv);
  if(id){const pin=course.pin;playFlourish($('flourish'),id,()=>view.screenPoint?.(pin),{gold:goldFlourishes(lv)});}}
 // On the round screen (celebration.js): the full-width band for a birdie or
 // better, a quiet strip otherwise, two seconds at most, and the next turn is
 // announced as it starts to leave.
 el.classList.toggle('rh-band',!!cele?.big);el.classList.toggle('rh-quiet',!!cele&&!cele.big);el.classList.remove('leaving');
 if(cele){const t=cele.timing;el.style.setProperty('--b-in',t.in+'ms');el.style.setProperty('--b-hold',t.hold+'ms');el.style.setProperty('--b-out',t.out+'ms');
  clearTimeout(holeOutLeave);holeOutLeave=setTimeout(()=>el.classList.add('leaving'),turnAfter(t));}
 clearTimeout(holeOutTimer);holeOutTimer=setTimeout(()=>{el.hidden=true;el.classList.remove('leaving');},cele?bannerLength(cele.timing):2700);
}
// THE CLOSE-UP (spec 7.3): the golfer's ball beside the score, turning slowly
// while the banner is up -- drawn from the finish's own rule a frame at a time,
// 72 pixels square, so it costs a few thousand pixel writes a frame and no 3D
// render. Stops when the banner goes. PLACED: a turn every 4 s.
function spinHoleOutBall(canvas,finish){
 if(!canvas)return;const ctx=canvas.getContext('2d'),size=canvas.width,t0=performance.now();
 const draw=now=>{if(!canvas.isConnected||canvas.closest('[hidden]'))return;
  ctx.putImageData(new ImageData(ballPixels(finish,size,((now-t0)/4000)%1),size,size),0,0);requestAnimationFrame(draw);};
 draw(t0);
}
function renderResult(event){
 if(hud1)nextShotCard();
 const r=latest.result,s=latest.shot;const title=round.finished?'Round complete':round.holeComplete?'Hole complete':event.holed?'In the hole!':r.lipped?'Lipped out!':event.putts?awardWords(event.putts,round.putting).title:r.hazard?r.hazard:'Shot information';
 let html=`<h3>${title}</h3>${event.complete?holeCard(event):''}<p>${r.hazard?(r.hazard==='Water'?'In a penalty area. Choose your relief at the foot of the screen.':'Out of bounds.'):event.putts?awardWords(event.putts,round.putting).line:''}</p>`.replace('<p></p>','')+gridHTML();
 // The choice is made ON THE COURSE now: every ball is drawn where it lies and
 // the bar at the foot of the screen steps between them. A duplicate list here
 // would be a second way to answer the same question, and the worse one.
 if(round.scrambleSelection)html+='<p>Every ball the team hit is on the course. Step through them below and take the one you want.</p>';
 if(round.holeComplete)html+=`<button class="continue" id="continueRound">${round.finished?'View final scorecard':'Continue to hole '+(round.hole+2)} →</button>`;
 $('shotResult').innerHTML=html;sizePanel();

 if($('continueRound'))$('continueRound').onclick=()=>{if(round.finished)openPanel('score');else advanceHole();};
}
function afterSelection(){endPick();save();setUpTurn();if(round.holeComplete){showHoleCompletion();toast('Team score recorded, including automatic putts.');}else toast('Team lie selected. Everyone plays from here.');}

// CHOOSING THE TEAM'S BALL, ON THE COURSE RATHER THAN FROM A LIST.
//
// A scramble choice used to be a row of buttons reading "Alex · 148 yd". That is
// the one thing a list cannot answer: whether the shorter one is behind a
// bunker, or the longer one is on the wrong side of a ridge. Every ball the team
// hit is drawn where it lies in the colour of the golfer who hit it, the bar
// steps between them and puts the camera behind each in turn, and the check mark
// takes the one you are looking at.
let pickIndex=0;
const pickList=()=>round.candidates.map(c=>({...c,colour:playerColour(c.player),
 name:round.players[c.player]?.name||'Player'}));
function beginPick(){
 if(!round.scrambleSelection||!round.candidates.length)return;
 pickIndex=0;
 // The nearest ball first. It is not always the one to take, but it is the one
 // a group looks at first, and opening on it means the common case is one press.
 const list=pickList();
 pickIndex=list.reduce((best,c,i)=>c.distance<list[best].distance?i:best,0);
 showPick();
 computerPicks();
}
function showPick(){
 const list=pickList();
 if(!list.length)return endPick();
 pickIndex=Math.max(0,Math.min(list.length-1,pickIndex));
 const c=list[pickIndex];
 $('pickBar').hidden=false;
 $('pickCount').textContent=`${pickIndex+1} / ${list.length}`;
 $('pickSummary').innerHTML=`<span class="pick-who"><span class="player-dot" style="background:${c.colour}"></span>`
  +`${escape(c.name)}</span> · ${Math.round(c.distance/YARD)} yd to the pin`
  +(c.putts?` · ${scoreText(c.putts)} putts`:c.penalty?` · +${c.penalty} penalty`:'')
  +(c.hazard?` · ${escape(String(c.hazard))}`:'');
 view.setCandidateBalls(list,pickIndex);
 // The playing ball is HIDDEN while the team decides. There is no single ball
 // yet -- that is the question -- and leaving it on the course puts a second
 // mesh inside whichever candidate it happens to be sitting on.
 view.ball.visible=false;view.ballRing.visible=false;
 // The camera goes behind the ball looking down the line to the pin -- the view
 // the next shot would be played from, which is the whole question being asked.
 const bearing=Math.atan2(course.pin.x-c.position.x,course.pin.z-c.position.z)*180/Math.PI;
 view.setCamera(c.position,bearing,false);
 view.aimLine.visible=false;view.aimRing.visible=false;
 updateHUD();
}
function stepPick(by){
 const n=round.candidates.length;if(!n)return;
 pickIndex=(pickIndex+by+n)%n;
 showPick();
}
function endPick(){
 $('pickBar').hidden=true;
 view.clearCandidateBalls?.();
 if(view?.ball)view.ball.visible=true;
}
// The hole, seen whole. Every tracer at once from a slow high orbit, for as long
// as the scorecard is up. The camera settings are put back exactly as they were
// -- this is a look at the hole, not a change to how the player views the game.
function startHoleSummary(){
 if(!holeTrails.length)return;
 summaryCamera={...view.config};
 holeSummary=0;
 view.setTrail([]);
 view.setShotHistory([...rivalTrails(),...holeTrails]);
 view.ball.visible=false;view.ballRing.visible=false;view.aimLine.visible=false;view.aimRing.visible=false;
 view.summaryOrbit(0);
}
function endHoleSummary(){
 if(!summaryCamera)return;
 Object.assign(view.config,summaryCamera);summaryCamera=null;
 view.clearShotHistory();
 view.ball.visible=true;view.ballRing.visible=true;
}
function cancelAdvance(){clearTimeout(completionTimer);completionTimer=null;clearTimeout(advanceTimer);clearInterval(advanceCountdown);advanceTimer=advanceCountdown=null;}
// A HOLE NOBODY HAS PLAYED YET gets the arrival: the establishing pose, the
// hold, then the descent onto the ball. Anything else -- resuming a round in
// the middle of a hole, stepping back from the overview -- gets the plain
// flight, because an establishing shot of a hole you are halfway down is a
// recap nobody asked for.
//
// The range is excluded on purpose. It is one flat rectangle with no shape to
// establish, and you go there to hit balls: a hold every visit would be in the
// way by the second one.
function freshHole(){
 return !settings.range&&!round.finished&&!round.holeComplete&&
  !round.scrambleSelection&&round.strokes?.every(n=>n===0);
}
// FREE RELIEF FROM A CART PATH (architect-courses, phase 2; relief.js
// `pathRelief`): a ball at rest on a path is lifted to the nearest point of
// complete relief and dropped, no penalty, and the golfer is told. Not in a
// scramble, whose balls are chosen between rather than played.
function takePathRelief(result){
 if(result.hazard||result.holed||round.holeComplete||round.mode==='scramble'||rangeMode)return;
 if(!OBSTRUCTIONS.has(course.surface(result.end.x,result.end.z)))return;
 const r=pathRelief((x,z)=>course.surface(x,z),result.end,course.pin);if(!r)return;
 const i=round.positions.findIndex(p=>Math.abs(p.x-result.end.x)<1e-6&&Math.abs(p.z-result.end.z)<1e-6);if(i<0)return;
 round.positions[i]={...round.positions[i],x:r.spot.x,z:r.spot.z};
 toast('On the cart path: free relief, dropped beside it (no penalty).');
}
// A NEW HOLE IS INTRODUCED (piece 5, part 3; hole-intro.js): its card and a
// sweep from tee to green (camera-tours.js makeHoleSweep), then a 1 s settle
// into the address view. It replaced the arrival. Off in the camera settings,
// already introduced in this run of the game, or not a fresh hole: the plain
// short fly to the ball.
function arriveAtHole(){
 if(freshHole()&&requestIntro())return;
 view.flyCamera(round.position,aim);
}
// THE INTRODUCTION, WIRED. It rides the renderer's camFlight (never `tour`,
// which makes takeShot refuse): A SHOT IS NEVER LOST OR DELAYED. Every shot
// path calls endIntro('shot') first -- takeShot's first line, the monitor's
// socket, onlineWatch, onlineHostShot, the swing pad's stroke, a computer
// golfer's swing -- which cuts to the address view, so the shot plays exactly
// as if no introduction had run. Anything else that takes the camera (a
// setCamera, a shot's follow) is seen in the frame (stepIntro) and the card
// goes in the same frame. `waiting` holds the sweep's first picture behind
// the loading cover and the forecast card; the sweep starts when both are
// gone. The set of holes introduced lives only in memory: Menu then Continue
// does not replay one; a cold start on an unplayed tee plays it once.
const introSeen=new Set(),intro=createIntro();
let introFlight=null,introHold=null,introEatClick=0,introEatKey='';
function introCardData(){
 return introCard(holeSlab({hole:round.hole,par:holePar(course),yards:teeOn(playTees(course),round.teeOf(round.active))?.yards??course.routeLength/YARD,course:playingCourseName()}));
}
function requestIntro(force=false){
 if(!course||!view||appMode==='menu')return false;
 const key=introKey(round.uid,round.hole);
 // Asked again for the same hole (a guest's start asks twice): already under way.
 if(intro.busy()&&intro.key===key)return true;
 if(document.hidden&&!force)return false;
 if(!force&&!introWanted({fresh:freshHole(),range:rangeMode||!!settings.range,challenge:!!challenge||challengeStarting,prefs:view.config,seenKey:key,seen:introSeen}))return false;
 endIntro('again',false);
 const times=introTimes(course.length,holePar(course));
 const f=view.introduceHole(round.position,aim,(h,w,address)=>makeIntroPath(makeHoleSweep(h,w,{seconds:times.sweep}),address,w,{settle:times.settle}));
 if(!f)return false;
 f.frozen=true;introFlight=f;introSeen.add(key);intro.request(key,times.sweep,performance.now());
 // The turn flash fired in setUpTurn, before this: it comes back when the
 // introduction ends (afterIntro). One centred card at a time.
 const tf=$('turnFlash');if(tf)tf.hidden=true;clearTimeout(flashTurn.timer);lastTurn='';
 return true;
}
function showIntroCard(){
 const el=$('holeIntro');if(!el)return;
 const c=introCardData();
 el.innerHTML=`<div class="hi-n">${escape(c.hole)}</div><div class="hi-f">${c.name?`<div class="hi-name">${escape(c.name)}</div>`:''}<div class="hi-line"><span>${escape(c.par)}</span><i>·</i><span>${escape(c.yards)}</span></div></div>`;
 el.classList.remove('leaving');el.hidden=false;
}
function hideIntroCard(now=true){const el=$('holeIntro');if(!el)return;if(now){el.hidden=true;el.classList.remove('leaving');}else el.classList.add('leaving');}
// Ends it, whatever state it is in. `cut`: the camera cuts to the address view
// (a skip, a shot); otherwise only our own flight is stopped (the course is
// being replaced, or something else already has the camera).
function endIntro(reason='skip',cut=true){
 if(!intro.busy())return false;
 const f=introFlight;intro.skip(reason);introFlight=null;introHold=null;
 hideIntroCard(true);introShowAim(reason!=='load'&&reason!=='mode');
 if(f&&view.camFlight===f){if(cut&&appMode==='play'&&course)view.setCamera(round.position,aim,true);else view.cancelFlight();}
 afterIntro(reason);
 return true;
}
// What waited for it: the turn flash, and a computer golfer with the honour
// (cpuMayPlay waits for it; its retries may have run out during a long wait
// behind the forecast card, so it is asked again).
function afterIntro(reason){
 // A shot path ended it, but the shot may still be refused (a monitor ball on
 // a computer golfer's turn, another seat's online): a frame later, with no
 // ball in the air and no stroke under way, what waited is put back.
 if(reason==='shot'){requestAnimationFrame(()=>{if(!flight&&!swing&&!intro.busy())afterIntro('refused');});return;}
 if(reason==='load'||reason==='mode'||appMode!=='play'||!course)return;
 // Ended by the Flyover, which is not yet `tour` here: stopTour flashes it.
 if(reason!=='tour')flashTurn();
 if(!flight&&!round.holeComplete&&!round.finished&&isComputer(round.player)&&online?.role!=='guest')planComputerTurn();
}
// The sweep may start: in play, the loading cover, the forecast card and the
// version notice gone, no panel or pause screen.
function introClear(){
 return appMode==='play'&&!view.readying&&$('generating')?.hidden!==false&&$('forecastCard')?.hidden!==false&&$('versionNotice').hidden&&!panel&&!menuBackdrop&&!$('app').classList.contains('rh-paused');
}
// Once a frame, before the frame is drawn.
function stepIntro(now){
 if(!intro.busy())return;
 const f=introFlight;
 // Anything else took the camera (or the flight finished): the card goes now.
 if(!f||view.camFlight!==f){endIntro('cut',false);return;}
 if(introSweeping())introHideAim();
 if(intro.state==='waiting'){
  if(intro.waitedTooLong(now)){endIntro('wait');return;}
  // A practice challenge is set only after its round is built.
  if(challenge){endIntro('challenge');return;}
  if(introClear()){intro.begin();f.frozen=introHold!=null;showIntroCard();}
  return;
 }
 const sweep=f.path.sweepSeconds;
 if(introHold!=null){f.frozen=true;f.elapsed=Math.min(introHold*sweep,sweep-1e-3);}
 // The card leaves before the green fills the picture (hole-intro.js
 // `cardShare`), and comes back if the lab's hook steps the sweep back.
 if(intro.state==='playing'){
  const el=$('holeIntro'),up=introCardUp(f.elapsed,sweep);
  if(el&&!el.hidden&&up===el.classList.contains('leaving')){if(up)showIntroCard();else hideIntroCard(false);}
 }
 if(intro.state==='playing'&&f.elapsed>=sweep){intro.settle();hideIntroCard(false);introShowAim(true);}
}
// THE AIM LINE AND ITS RING ARE NOT DRAWN DURING THE SWEEP (the line ran from
// the tee up through the card, seen in the first pictures; 16 December 2026),
// and neither is the green's reading (the frame loop's setReadingHidden).
// Hidden each frame of the sweep, because a turn being set up can switch them
// back on; what was showing is put back at the settle's cut or when the
// introduction ends, before a shot path hides them again for the flight.
let introAim=null;
function introHideAim(){
 if(!view?.aimLine||!(view.aimLine.visible||view.aimRing.visible))return;
 introAim=introAim||{line:false,ring:false};
 introAim.line=introAim.line||view.aimLine.visible;introAim.ring=introAim.ring||view.aimRing.visible;
 view.aimLine.visible=view.aimRing.visible=false;
}
function introShowAim(restore=true){
 const a=introAim;introAim=null;
 if(!a||!restore||!view?.aimLine)return;
 if(a.line)view.aimLine.visible=true;
 if(a.ring)view.aimRing.visible=true;
}
// The Phone tier's lighter far trees while the sweep is up (main.js `flyingView`).
const introSweeping=()=>intro.state==='waiting'||intro.state==='playing';
// SKIPPED AT ONCE by any key, click, tap, wheel or controller button, which
// is then NOT acted on (no aim change, no button press) -- except Escape and
// the Menu button, which skip and do what they do, and a press on the swing
// pad, which starts the swing (a shot is never swallowed). Captured on the
// window ahead of every other listener (these are added as the module loads).
const INTRO_PASS_KEYS=new Set(['ShiftLeft','ShiftRight','ControlLeft','ControlRight','AltLeft','AltRight','MetaLeft','MetaRight','CapsLock','NumLock']);
addEventListener('keydown',e=>{
 if(!intro.skippable()||e.repeat||INTRO_PASS_KEYS.has(e.code))return;
 endIntro('key');
 // Escape skips and pauses; the browser's own keys (F1-F12, anything with
 // Ctrl, Alt or the Windows/Command key) skip and still reach the browser.
 if(e.code==='Escape'||/^F[0-9]+$/.test(e.code)||e.ctrlKey||e.altKey||e.metaKey)return;
 introEatKey=e.code;e.preventDefault();e.stopImmediatePropagation();
},true);
addEventListener('keyup',e=>{if(introEatKey&&e.code===introEatKey){introEatKey='';e.preventDefault();e.stopImmediatePropagation();}},true);
addEventListener('pointerdown',e=>{
 if(!intro.skippable())return;
 const t=e.target,swingPress=!!t?.closest?.('#swingArea'),menu=!!t?.closest?.('#rhMenu');
 endIntro(swingPress?'shot':'tap');
 if(swingPress||menu)return;
 introEatClick=performance.now();e.preventDefault();e.stopImmediatePropagation();
},true);
for(const type of ['pointerup','click'])addEventListener(type,e=>{
 if(!introEatClick)return;
 if(performance.now()-introEatClick>1500){introEatClick=0;return;}
 if(type==='click')introEatClick=0;
 e.preventDefault();e.stopImmediatePropagation();
},true);
addEventListener('wheel',e=>{if(!intro.skippable())return;endIntro('wheel');e.preventDefault();e.stopImmediatePropagation();},{capture:true,passive:false});
// A hidden page draws no frames, so the sweep would stand still and hold a
// computer golfer (and a room) with it: hidden, it ends.
document.addEventListener('visibilitychange',()=>{if(document.hidden)endIntro('hidden');});
function advanceHole(){
 // Online, the host moves the group to the next tee; a guest goes with it
 // when the host's round says so (onlineApply).
 if(online?.role==='guest'&&online.phase==='playing')return;
 cancelAdvance();endHoleSummary();
 // Online, those the host seated join the group here, at the next tee.
 if(round.holeComplete&&!round.finished)onlineSeatNow();
 // Growing the next hole is real work that can fail, and this is reached from a
 // timer as often as from a button -- an unhandled rejection here would leave
 // the player on a finished hole with nothing happening and nothing said.
 if(round.endless)return void growNextEndless().catch(e=>{
  toast(e?.message||'That hole could not be grown. Try again.');
  openPanel('score');
 });
 if(round.nextHole()){closePanel();loadCourse();arriveAtHole();}
}
// Each hole is grown from the run's seed and its own number, so the same run
// always plays the same holes in the same order however many times it is put
// down and picked up again.
async function growNextEndless(){
 if(!round.nextHole())return;
 closePanel();
 await whileGenerating('Growing the next hole…',async report=>{
  // The golfer's own settings ride across each new hole. Rebuilt from the seed
  // alone, every hole quietly reset the bag in `settings`, and the next autosave
  // wrote that reset to disk.
  settings=endlessFor(round.seed,round.hole,settings);
  await prepareWorld(report);
  loadCourse();
 });
 // After the overlay, not inside it: the hold is meant to be looked at, and
 // starting it behind a full-screen scrim spends it on nothing.
 arriveAtHole();
}
// THE SCORECARD WAITS FOR THE XP (the owner, 14 October 2026). It opened
// HOLE_REVEAL_MS after the hole-out, while the popup was still filling its
// bar, and blurred it out. Now HOLE_REVEAL_MS is the least it waits: while the
// popup or a level-up banner is up or queued it looks again every
// SCORECARD_RECHECK_MS, and opens SCORECARD_AFTER_XP_MS after they clear. PLACED.
const SCORECARD_RECHECK_MS=200,SCORECARD_AFTER_XP_MS=400;
function showHoleCompletion(){
 // The lab is a bench, not a round. Holing out there is the result being
 // examined, so nothing sweeps it away: no scorecard, no countdown, no next hole.
 startHoleSummary();
 // A tour event: the leaderboard moves on, and a finished round goes in.
 if(round.event){if(round.finished)finishEventRound();drawEventTicker();}
 let waited=false;
 const open=()=>{completionTimer=null;if(!round.holeComplete||flight)return;
  if(xpBusy()){waited=true;completionTimer=setTimeout(open,SCORECARD_RECHECK_MS);return;}
  if(waited){waited=false;completionTimer=setTimeout(open,SCORECARD_AFTER_XP_MS);return;}
  openPanel('score');if(round.finished)return;
  if($('pauseAdvance'))$('pauseAdvance').onclick=()=>{cancelAdvance();if(online)online.cardWait=null;$('autoAdvanceLabel').textContent='Automatic advance paused';$('pauseAdvance').disabled=true;};
  // ONLINE, EVERY SCREEN SEES THE CARD BEFORE THE GROUP MOVES ON (the owner,
  // 20 November 2026). A guest says it has shown the card, and the host moves
  // everyone on; the host's countdown starts once every guest still connected
  // has said so (onlineCardCheck). Next hole now still moves on at once.
  if(online?.phase==='playing'){
   if(online.role==='guest'){
    online.session.seen(round.hole);
    if($('autoAdvanceLabel'))$('autoAdvanceLabel').textContent='The host moves everyone to the next tee';
    for(const id of ['pauseAdvance','nextHoleScore'])if($(id))$(id).hidden=true;
    return;
   }
   online.cardWait=round.hole;onlineCardCheck();return;
  }
  startAdvance();
 };
 cancelAdvance();completionTimer=setTimeout(open,HOLE_REVEAL_MS);
}
// The countdown to the next tee, on the open scorecard.
function startAdvance(){
 let seconds=8;const label=$('autoAdvanceLabel');if(label)label.textContent=`Next hole in ${seconds} seconds`;
 advanceCountdown=setInterval(()=>{seconds--;if($('autoAdvanceLabel'))$('autoAdvanceLabel').textContent=`Next hole in ${Math.max(0,seconds)} seconds`;},1000);
 advanceTimer=setTimeout(advanceHole,8000);
}
// The host's card, waiting on the guests' (online.cardWait: the hole whose
// card is up and waiting). Called when a guest's card is shown, and when a
// guest is lost, dropped or leaves.
function onlineCardCheck(){
 if(online?.role!=='host'||online.cardWait==null)return;
 if(online.cardWait!==round.hole||!round.holeComplete||round.finished||advanceTimer){online.cardWait=null;return;}
 const left=online.session.unseen(round.hole);
 if(left.length){if($('autoAdvanceLabel'))$('autoAdvanceLabel').textContent=`Waiting for ${left.map(m=>m.name).join(', ')} to see the card`;return;}
 online.cardWait=null;startAdvance();
}
// A range session: every shot hit since the range was opened.
//
// Kept here rather than on the round because there IS no round -- no strokes, no
// card, no hole to complete. The only thing a range owes you is what the ball
// did, so that is the only thing recorded.
let rangeShots=[];
// Offline is the shot's own miss, measured across the line it was AIMED down --
// not the distance from the green. Aiming at the 250 target and finishing beside
// it is a straight shot, and a readout that called it 30 yards offline because
// the green is elsewhere would be measuring the wrong thing.
function recordRangeShot(result){
 const shot=latest?.shot;if(!shot)return;
 rangeShots.push({
  // WHO HIT IT. A practice ground never rotates the golfer on its own -- the
  // card is clicked to change who is up -- so this is simply whoever was
  // selected when the ball was struck, and it is what the shot list filters on.
  player:round.active,
  playerName:round.player?.name??'Player',
  // A shot fired from typed data — the Lab tools box, or a real connected
  // monitor — did not come from the club selector, so it is not named after
  // whatever club happened to be showing.
  club:latest.typed?'Launch monitor':(clubs[$('club').value]?.label??$('club').value),
  // WHAT IT WAS HIT WITH, which is a different question from where the numbers
  // came from. `club` above is the SOURCE, and it says Launch monitor for a
  // shot that did not come off the club selector. Grouping dispersion by that
  // put a driver and a 7 iron in one circle with a 64 yard radius -- two clubs a
  // hundred yards apart, averaged into a number describing neither.
  //
  // The selector is the player's own statement of what they are hitting, which
  // is exactly how a real monitor session works: you pick the club in the app
  // and the device sends the ball. Nothing is inferred from the ball data.
  clubKey:clubs[$('club').value]?.label??$('club').value,
  carry:result.carry,total:result.total,apex:result.apex,
  offline:offlineOf(shot.origin,result.end,lastShot?.aim??aim),
  // WHERE IT WAS PLAYED FROM AND TO (16 October 2026): the mats or a chip or a
  // putt, the green being played to, and how close to its cup it finished --
  // what the exports and the short-game summary are made of.
  from:rangeStation.mode,green:activeGreen(course)?.name??'',
  toPin:Math.hypot(result.end.x-course.pin.x,result.end.z-course.pin.z),holed:!!result.holed&&!result.hazard,
  descent:result.descentAngle,
  speed:shot.speed,vla:shot.vla,spin:shot.spin,axis:shot.spinAxis,
  landing:result.landingSpeed,
  // WHERE IT FINISHED. Two numbers, kept on every row for as long as the
  // session lasts -- the dispersion read needs them after the replay payload
  // has aged out, and reconstructing them from carry and offline would be
  // deriving a position we already had exactly.
  end:{x:result.end.x,z:result.end.z},
  // THE SHOT, kept so the row can be watched again. `lastShot` is built fresh
  // per shot and its `result.points` is the SAME array `pushTrail` holds, so
  // for a shot still on the field this costs nothing at all.
  replay:lastShot,
 });
 // The range controls' session table, if the window is open (ui-range-controls.js).
 updateRangeSession(document,{rows:sessionRows(clubTable(rangeShots)),balls:rangeShots.length,golfers:new Set(rangeShots.map(s=>s.player??0)).size});
 // Past the tracer window the row would be the only thing keeping a ~660-point
 // flight alive, and a session has no end. The payload is dropped and the row
 // goes summary-only; the numbers, which are what the list is for, all stay.
 for(let i=rangeShots.length-1-SHOT_LINE_MAX;i>=0&&rangeShots[i].replay;i--)rangeShots[i].replay=null;
}
// The launch-monitor half of this is deliberately read off the SHOT that was
// fired rather than re-derived: speed, launch angle, spin and spin axis are
// inputs to the model, so reporting them back is reporting what was asked for.
// When real monitor data arrives it lands in the same four slots.
// Every shot this session for one golfer, over most of the screen.
//
// Opened by clicking the SHOT number on the player card, so the thing you click
// names what you get: that player's shots. Reads `rangeShots`, which has carried
// the full launch-monitor set from the beginning -- this is presentation over
// data that already existed, not new recording.
function openShotList(index=round.active){
 const box=$('shotList');if(!box)return;
 const who=round.players[index]?.name??'Player';
 const mine=rangeShots.map((s,i)=>({...s,n:i+1})).filter(s=>s.player===index);
 $('shotListTitle').textContent=`${who} · ${mine.length} shot${mine.length===1?'':'s'}`;
 $('shotListSub').textContent=mine.length
  ? 'This session. Launch numbers are the shot that was fired, not a re-derivation.'
  : 'No shots yet this session.';
 if(!mine.length){
  $('shotListBody').innerHTML=`<p class="empty">No shots recorded for ${escape(who)} yet.</p>`;
 }else{
  const num=(v,d=0)=>Number.isFinite(v)?v.toFixed(d):'—';
  $('shotListBody').innerHTML=`<table><thead><tr>`
   +['#','CLUB','BALL mph','LAUNCH ANGLE °','SPIN','AXIS','CARRY yd','TOTAL yd','OFFLINE yd','APEX ft','','']
     .map(h=>`<th>${h}</th>`).join('')
   +`</tr></thead><tbody>`
   +mine.map(s=>`<tr><td>${s.n}</td><td>${escape(s.club)}</td>`
     +`<td>${num(s.speed/MPH,1)}</td><td>${num(s.vla,1)}&deg;</td>`
     +`<td>${num(s.spin)}</td><td>${num(s.axis,1)}&deg;</td>`
     +`<td>${num(s.carry/YARD,1)}</td><td>${num(s.total/YARD,1)}</td>`
     // Offline keeps its side: left of the aim line reads L, right reads R.
     +`<td>${num(Math.abs(s.offline/YARD),1)} ${s.offline>=0?'R':'L'}</td>`
     +`<td>${num(s.apex*3.28084)}</td>`
     // Disabled rather than missing once the payload has aged out: a row with no
     // button at all reads as a bug, and the title says which it is.
     +`<td><button class="row-replay" data-view="${s.n-1}"${s.replay?'':' disabled'}>View</button>`
     +`<td><button class="row-replay" data-replay="${s.n-1}"${s.replay?'':' disabled title="Only the last '+SHOT_LINE_MAX+' shots of a session can be replayed."'}>Replay</button></td></tr>`).join('')
   +`</tbody></table>`;
  for(const b of $('shotListBody').querySelectorAll('[data-view]'))
   b.onclick=()=>{const i=Number(b.dataset.view),row=rangeShots[i];
    if(!row?.replay){toast('That shot is past the replay window.');return;}
    // PINNED. The views stop following play until the next shot is struck,
    // because a panel that jumped to the live ball the moment you opened an old
    // row would make the row unreadable.
    viewShot={...row.replay,label:`Shot ${i+1} · ${row.club}`};
    closeShotList();openPanel('views');};
  for(const b of $('shotListBody').querySelectorAll('[data-replay]'))
   b.onclick=()=>{const row=rangeShots[Number(b.dataset.replay)];
    if(!row?.replay){toast('That shot is past the replay window.');return;}
    const n=Number(b.dataset.replay)+1;replayShot(row.replay,`SHOT ${n} REPLAY`);};
 }
 box.hidden=false;
}
const closeShotList=()=>{const b=$('shotList');if(b)b.hidden=true;};
// Redraws the 2D views if they are open. Called after every shot and whenever a
// row is chosen, and a no-op when the panel is closed -- so every caller can
// call it without asking whether anyone is looking.
function drawShotViews(){
 const side=$('shotSide'),plan=$('shotPlan');if(!side||!plan)return;
 const record=viewShot??lastShot;
 const caption=$('viewsCaption');
 if(!record?.result?.points?.length){
  side.getContext('2d').clearRect(0,0,side.width,side.height);
  plan.getContext('2d').clearRect(0,0,plan.width,plan.height);
  if(caption)caption.textContent='Hit a shot to see it from the side and from above.';
  return;
 }
 // Height above where the ball was struck, as if the ground were flat
 // (shot-views.js, shotProfile) -- never the turf under each sample.
 const profile=shotProfile(record.result.points,record.shot.origin,record.aim??0);
 drawSideView(side,profile);
 drawPlanView(plan,profile);
 if(caption){
  const r=record.result;
  caption.textContent=`${record.label??'Last shot'} · carry ${(r.carry/YARD).toFixed(1)} yd · total ${(r.total/YARD).toFixed(1)} yd · apex ${Math.round(r.apex*3.28084)} ft`;
 }
}
// THE SHOT PANEL, AND WHY IT IS DRAWN FROM A RECORD RATHER THAN FROM THE SCREEN.
//
// One panel carries the shot's numbers, along the bottom of the course by
// default, moved and resized like any other (layout.js). It REPLACED three
// things on 10 October 2026, at the owner's request: the flight bar (a pill
// showing ball speed, launch and spin beside Skip while the ball flew), the
// big-numbers card a monitor shot got after it landed, and the "Last shot" fold
// at the foot of the shot controls. Three readouts that each decided for
// themselves what a shot was worth showing became one, showing the tiles the
// player ticks in Shot data, in the order they dragged them into.
//
// ITS LINE LIVES IN THE PLAY WINDOW (13 October 2026, the owner's call). Once
// the numbers became tiles (*THE SHOT TILES*) the panel was a slim bar -- which
// shot this is, Skip, the end-of-flight countdown, a penalty or hole-out note,
// the fold -- in a window of its own along the foot of the course. It is now a
// section near the top of the window the player plays from: the shot controls
// by hand, the launch monitor's window when it is armed (drawMonitorState
// moves it). While a ball flies, that window shrinks to this line alone
// (style.css, *A BALL IN THE AIR CLEARS THE SCREEN*), so Skip and the live dot
// stay where the player was already looking.
//
// Every state renders the SAME function from the SAME record: the shot in the
// air, the shot just played, the shot played ten minutes ago, a replay, a range
// session. `record` is a lastShot-shaped object or null. Null is a real state
// -- nothing has been hit yet -- and renders the configured tiles with dashes in
// them, so the panel has the shape it will keep instead of appearing from
// nowhere.
//
// WHILE A BALL FLIES the record is the flight's own, read at the flight's clock
// (`liveRecord`, shot-data.js): everything the strike fixed shows at once, and
// carry and total COUNT UP with the ball -- carry freezing where it lands, total
// running on through the roll. This reverses the rule of 26 September, which
// kept carry and total off the screen until the ball stopped, because the whole
// flight is simulated at the strike and printing its result gave the ending
// away. A number that climbs with the ball is a reading, not a prediction, and
// the owner asked for exactly that. Until then the panel showed the shot BEFORE
// the one in the air, which is gone with the rule.
function cardRecord(){return flight?.record?liveRecord(flight.record,flight.elapsed):lastShot;}
// THE SHOT TILES (11 October 2026, the owner's call after trying a grid in
// sections): every number ticked in Shot data is its own small box on the
// course, dragged anywhere and left there -- the way GSPro places its data
// tiles. The shot panel shrank to a slim bar for the shot's state, Skip, the
// countdown and any penalty message, and its fold shows and hides the tiles;
// since 13 October that bar is a line in the play window.
// Rejected on the way here: one panel of tiles (too big a block over the
// course), and the same split into Ball / Club / Result sections, boxed and
// equal-sized (the owner: "I don't like it").
//
// WHERE A TILE NOBODY HAS MOVED SITS (13 October 2026, the owner's call). On
// anything bigger than a phone, in a row along the foot of the course,
// centred in the room between the window you play from -- the shot
// controls, or the launch monitor's window when it is armed -- and the map;
// what does not fit goes in a second row above. On a phone, in a row across
// the top, three at most and sized to share it. Until then they sat in rows
// centred on the shot bar along the foot of the course; the bar has since gone
// into the play window (*THE SHOT PANEL*), so the row is placed on its own.
// Tried and rejected the same day: one column down the left, beside the play
// window and level with its top. The owner: align them "to the bottom instead
// of the left side". Also rejected: a column under the window, which shrinks
// to its shot line while a ball flies -- tiles hung from its foot would jump
// up the screen with every shot -- and at 1280 x 720 has no room under it.
//
// A moved tile keeps its place as a fraction of the playing area, separately
// for each set -- by hand, an armed monitor, a phone -- (fairway-shot-tiles-v1);
// Reset layout puts every tile back.
function panelFields(){return shotPrefs.fields;}
// Whether the phone layout is in force, read off the stylesheet, which decides
// it (`--phone` in its phone query), so the tiles can never disagree with the
// rest of the screen about what a phone is.
const phoneScreen=()=>getComputedStyle($('world')).getPropertyValue('--phone').trim()==='1';
// Which set of tiles is on screen: a phone's own, or the one for the way of
// playing in force (shot-data.js).
const tileSet=()=>phoneScreen()?'phone':playMode();
let gridSet=null;
// Loads the set in force if it has changed -- arming a monitor, or a window
// crossing into or out of the phone layout -- and says whether it did.
function syncTileSet(){
 const s=tileSet();if(s===gridSet)return false;
 gridSet=s;shotDataEditing=null;shotPrefs=loadShotData(s);refreshShotGrid();return true;
}
// A tile's note is the lie's penalty, in red beside the number (shot-data.js).
const tileInner=c=>`<strong>${c.value}${c.unit?`${c.unit.startsWith('°')?'':' '}<small>${c.unit}</small>`:''}${c.note?`<em class="tile-note">${escape(c.note)}</em>`:''}</strong><span>${escape(c.label.toUpperCase())}</span>`;
const TILE_KEY='fairway-shot-tiles-v1';
let tilePlaces={};try{tilePlaces=JSON.parse(localStorage.getItem(TILE_KEY))||{};}catch{}
const keepTilePlaces=()=>{try{localStorage.setItem(TILE_KEY,JSON.stringify(tilePlaces));}catch{}};
function resetTilePlaces(){tilePlaces={};keepTilePlaces();placeTiles();}
// The grid's old entry point: it draws the tiles and leaves nothing in the
// bar, so the callers that build the bar's HTML around it keep working. The
// folded summary is redrawn with them: a shot that ended through renderResult
// left it on the last number counted in flight -- "16 carry" beside a carry
// tile reading 219 (found 13 October 2026).
function gridHTML(record=cardRecord()){drawTiles(record);drawShotSummary(record);return '';}
function drawTiles(record){
 const box=$('shotTiles');if(!box)return;
 const cells=shotGrid(record,{fields:panelFields(),columns:0}).cells;
 box.innerHTML=cells.map(c=>`<div class="shot-tile${c.blank?' blank':''}" data-field="${c.id}" title="Drag to move">${tileInner(c)}</div>`).join('');
 placeTiles();
}
function placeTiles(){
 const box=$('shotTiles'),w=$('world');if(!box||!w)return;
 if(hud1){for(const t of box.children){t.style.left=t.style.top=t.style.width=t.style.minWidth='';}return;}
 if(!box.offsetParent)return;
 const W=w.clientWidth,H=w.clientHeight,z=uiZoom(),wr=w.getBoundingClientRect(),gap=6;
 const rel=el=>{const r=el.getBoundingClientRect();return {l:(r.left-wr.left)/z,t:(r.top-wr.top)/z,r:(r.right-wr.left)/z,b:(r.bottom-wr.top)/z};};
 const shown=el=>el&&!el.hidden&&el.offsetParent&&el.getBoundingClientRect().width>0;
 // The window the player plays from; armed, the shot controls are not shown.
 const home=[document.querySelector('#world .bottom-area'),$('monitorPanel')].find(shown);
 const phone=phoneScreen();
 for(const t of box.children){t.style.width='';t.style.minWidth='';t.classList.toggle('phone',phone);}
 const mine=tilePlaces[tileSet()]||{};
 const free=[...box.children].filter(t=>{
  const p=mine[t.dataset.field];
  if(!p)return true;
  t.style.left=Math.max(0,Math.min(W-t.offsetWidth,p.x*W))+'px';t.style.top=Math.max(0,Math.min(H-t.offsetHeight,p.y*H))+'px';
  return false;
 });
 if(!free.length)return;
 if(phone){
  // Across the top, from the left edge to the right, starting past the play
  // window if, held sideways, it runs up to the top.
  const y=10;
  const h=home?rel(home):null;
  const x0=h?(h.t<y+60?h.r+gap:h.l):10;
  const right=W-10;
  const each=Math.max(48,Math.min(132,(right-x0-gap*(free.length-1))/free.length));
  free.forEach((t,i)=>{t.style.width=each+'px';t.style.left=x0+i*(each+gap)+'px';t.style.top=y+'px';});
  return;
 }
 // A row along the foot of the course, centred in the
 // room between the play window and the map; rows that do not fit stack
 // upward from the foot.
 const box2=el=>shown(el)?rel(el):null;
 const h=box2(home),map=box2(w.querySelector('.minimap'));
 let lo=12,hi=W-12;
 for(const r of [h,map].filter(Boolean)){
  if((r.l+r.r)/2<W/2)lo=Math.max(lo,r.r+gap*2);else hi=Math.min(hi,r.l-gap*2);
 }
 if(hi-lo<200){lo=12;hi=W-12;}
 // Each tile its own width: made all as wide as the widest ("Launch
 // direction"), eight no longer fitted one row at 1440 x 900 and the eighth sat
 // alone under the other seven.
 const rows=[[]];let used=0;
 for(const t of free){const tw=t.offsetWidth;if(rows.at(-1).length&&used+tw>hi-lo){rows.push([]);used=0;}rows.at(-1).push(t);used+=tw+gap;}
 const rowH=Math.max(...free.map(t=>t.offsetHeight))+gap;
 rows.forEach((row,i)=>{
  const width=row.reduce((a,t)=>a+t.offsetWidth+gap,-gap);
  let x=Math.max(0,lo+(hi-lo-width)/2);
  const y=Math.max(0,H-16-rowH*(rows.length-i)+gap);
  for(const t of row){t.style.left=x+'px';t.style.top=y+'px';x+=t.offsetWidth+gap;}
 });
}
// THE MAP AND THE SHOT NUMBERS MOVE (the owner, 18 October 2026: "I want to be
// able to move at least the map and the shot data around"; hud-places.js). On
// the 1.0 round screen the map is dragged by its title, the shot numbers (Tab)
// anywhere on them; a double-click puts either back, and Reset in the Tools
// window puts both back. Not over the big map (M), not on a phone (which
// keeps its own layout), not in the studio. A place is kept per device.
let hudPlaces=loadPlaces(),hudPlacesKey='',hudPlacesAt=0;
const placeable=()=>({map:document.querySelector('#world .minimap'),tiles:$('shotTiles')});
function movableNow(k){const w=$('world');return !!w&&hud1&&appMode==='play'&&!w.classList.contains('aim-view')&&(k!=='tiles'||w.classList.contains('rh-tiles'));}
// Puts a piece's top-left corner at (left, top) screen pixels from the playing
// area's corner, whatever zoom it is drawn at: one trial move measures how far
// a CSS pixel of its `left` moves it on screen.
function setPiecePos(el,left,top){
 const wr=$('world').getBoundingClientRect();
 el.style.right='auto';el.style.bottom='auto';el.style.transform='none';
 el.style.left='0px';el.style.top='0px';const a=el.getBoundingClientRect();
 el.style.left='100px';el.style.top='100px';const b=el.getBoundingClientRect();
 const kx=(b.left-a.left)/100||1,ky=(b.top-a.top)/100||1;
 el.style.left=((left-(a.left-wr.left))/kx).toFixed(1)+'px';el.style.top=((top-(a.top-wr.top))/ky).toFixed(1)+'px';
}
function clearPiecePos(el){for(const k of ['left','top','right','bottom','transform'])el.style[k]='';delete el.dataset.placed;}
function drawHudPlaces(force=false){
 const w=$('world');if(!w)return;const wr=w.getBoundingClientRect();
 const key=JSON.stringify([hudPlaces,hud1,appMode,w.classList.contains('aim-view'),w.classList.contains('rh-tiles'),Math.round(wr.width),Math.round(wr.height)]);
 if(!force&&key===hudPlacesKey)return;hudPlacesKey=key;
 for(const [k,el] of Object.entries(placeable())){
  if(!el)continue;const place=hudPlaces[k];
  if(!place||!movableNow(k)){if(el.dataset.placed)clearPiecePos(el);continue;}
  clearPiecePos(el);const r=el.getBoundingClientRect();if(!r.width)continue;
  const at=placeIn(place,{w:r.width,h:r.height},{w:wr.width,h:wr.height});
  setPiecePos(el,at.left,at.top);el.dataset.placed='1';
 }
}
function resetHudPlaces(k){hudPlaces=savePlaces(k?{...hudPlaces,[k]:undefined}:{});drawHudPlaces(true);}
function dragPiece(k,e){
 if(!movableNow(k)||e.button)return;
 const el=placeable()[k],w=$('world');if(!el)return;
 e.preventDefault();
 const wr=w.getBoundingClientRect(),r=el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,sx=e.clientX,sy=e.clientY;let moved=false;
 const move=ev=>{
  if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<4)return;
  moved=true;el.classList.add('dragging');
  const c=clampBox({left:ev.clientX-wr.left-dx,top:ev.clientY-wr.top-dy,w:r.width,h:r.height},{w:wr.width,h:wr.height},8);
  setPiecePos(el,c.left,c.top);el.dataset.placed='1';
 };
 const up=()=>{
  removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
  el.classList.remove('dragging');if(!moved)return;
  const now=el.getBoundingClientRect();
  hudPlaces=savePlaces({...hudPlaces,[k]:placeFrom({left:now.left-wr.left,top:now.top-wr.top,w:now.width,h:now.height},{w:wr.width,h:wr.height})});
  hudPlacesKey='';
 };
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
}
{
 const head=document.querySelector('#world .minimap .map-header'),tiles=$('shotTiles');
 head?.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))dragPiece('map',e);});
 head?.addEventListener('dblclick',e=>{if(!e.target.closest('button')&&movableNow('map'))resetHudPlaces('map');});
 tiles?.addEventListener('pointerdown',e=>{if(hud1)dragPiece('tiles',e);});
 tiles?.addEventListener('dblclick',()=>{if(movableNow('tiles'))resetHudPlaces('tiles');});
}
// DRAGGING A TILE: anywhere on it, mouse or finger, kept within the playing
// area. A press that never moves is not a drag and saves nothing.
{
 const box=$('shotTiles');
 box?.addEventListener('pointerdown',ev=>{
  const t=ev.target.closest('.shot-tile');if(!t||ev.button||hud1)return;
  ev.preventDefault();
  const w=$('world'),z=uiZoom(),sx=ev.clientX,sy=ev.clientY,ox=t.offsetLeft,oy=t.offsetTop;let moved=false;
  const move=e=>{
   if(!moved&&Math.hypot(e.clientX-sx,e.clientY-sy)<4)return;
   moved=true;t.classList.add('dragging');
   t.style.left=Math.max(0,Math.min(w.clientWidth-t.offsetWidth,ox+(e.clientX-sx)/z))+'px';
   t.style.top=Math.max(0,Math.min(w.clientHeight-t.offsetHeight,oy+(e.clientY-sy)/z))+'px';
  };
  const up=()=>{
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
   t.classList.remove('dragging');if(!moved)return;
   (tilePlaces[tileSet()]??={})[t.dataset.field]={x:t.offsetLeft/w.clientWidth,y:t.offsetTop/w.clientHeight};keepTilePlaces();
  };
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 });
 // The unmoved tiles follow the play window and the screen; a screen that
 // turns into a phone, or stops being one, changes the set as well.
 const again=()=>requestAnimationFrame(()=>{if(!syncTileSet())placeTiles();});
 new ResizeObserver(again).observe($('world'));
 for(const el of [document.querySelector('#world .bottom-area'),$('monitorPanel')])if(el)new MutationObserver(again).observe(el,{attributes:true,attributeFilter:['style','class','hidden']});
 new MutationObserver(again).observe($('world'),{attributes:true,attributeFilter:['class']});
}
// What the shot was, in one line, above the grid. The numbers themselves are in
// the grid, so this says which shot you are looking at rather than repeating it.
function shotCaption(record=cardRecord()){
 // Short: it shares a line with the fold in the play window, and the tiles
 // already say there is nothing yet with their dashes.
 if(!record)return '';
 const bits=[escape(record.player??'')];
 if(record.club)bits.push(escape(record.club));
 // The device's OWN name, as the shot carried it. This used to print the
 // bridge's device STATUS -- an object of ready and ball flags -- which read
 // "Alex · Driver · [object Object]" under every monitor shot.
 if(record.typed&&record.shot?.device)bits.push(escape(record.shot.device));
 return bits.filter(Boolean).join(' · ');
}
// The range's line says where the session stands rather than whose shot it was.
// Between shots only: while a ball flies it is that shot's caption like
// anywhere else.
function rangeCaption(){
 const s=rangeShots.at(-1);
 if(!s)return 'Ready when you are. Every shot stays on the field behind you.';
 const n=rangeShots.length;
 // A chip or a putt is judged by where it finished, not by its carry.
 if(s.from&&s.from!=='mats')return `${escape(s.club)} · shot ${n} of the session · ${s.holed?'holed':s.toPin<10*YARD?`${(s.toPin/.3048).toFixed(1)} ft from the cup`:`${Math.round(s.toPin/YARD)} yd from the cup`}`;
 // The averages are THIS CLUB's full shots (16 October 2026): averaged over
 // every shot of a session they mixed a driver with a wedge -- and, since the
 // range has putts, with putts -- into a number describing no club.
 const same=rangeShots.filter(r=>(r.from||'mats')==='mats'&&r.clubKey===s.clubKey),m=same.length;
 const mean=k=>same.reduce((a,b)=>a+b[k],0)/m;
 // Dispersion as a standard deviation, not as a min-to-max spread: one shank
 // should not be allowed to describe a session.
 const spread=Math.sqrt(same.reduce((a,b)=>a+(b.offline-mean('offline'))**2,0)/m);
 return `${escape(s.club)} · shot ${n} of the session`
  +(m>1?` · ${escape(s.clubKey)} average carry ${Math.round(mean('carry')/YARD)} yd · offline spread ±${(spread/YARD).toFixed(1)} yd`:'');
}
// THE WHOLE PANEL, redrawn. Every caller that used to rebuild its own version --
// standing, live, the range, a change in Shot data -- comes here.
function renderShotPanel(){
 const box=$('shotResult');if(!box)return;
 const record=cardRecord();
 const lead=rangeMode&&!flight?rangeCaption():shotCaption(record);
 // The caption -- whose shot, which club, or where the range session stands --
 // rides in the header beside the label rather than on a line of its own: the
 // panel sits over the course, and every line it spends is course hidden.
 $('shotCaption').innerHTML=lead;
 box.innerHTML=gridHTML(record);
 // With no shot to show the panel is not drawn at all (round-hud.css; the owner, UI/UX pass V3).
 $('world')?.classList.toggle('rh-no-shot',!record&&!(rangeMode&&!flight));
 sizePanel();
 drawPanelState();
}
// How many tiles wide the panel is by default: all of them in one row, or the
// column count the player fixed. The stylesheet caps it to the space there is.
function sizePanel(){
 placeTiles();
}
// Only the GRID, when the choice of tiles or their order changes: the panel may
// be showing a hole-out or a penalty above it (renderResult), which a full
// redraw would replace with the plain caption.
function refreshShotGrid(){
 drawTiles(cardRecord());drawShotSummary();
}
function showStandingResult(){renderShotPanel();}
function showRangeResult(){renderShotPanel();}
function showLiveResult(){renderShotPanel();}
// The header: what the panel is showing, and Skip while there is something to
// skip. The countdown at the end of a flight -- "Final lie · playing on in 3s"
// -- is written over the label by `liveLine` and stays until the flight ends.
function drawPanelState(){
 const panel=$('shotPanel');if(!panel)return;
 const flying=!!flight;
 panel.classList.toggle('flying',flying);
 $('skipFlight').hidden=!flying;
 // Round 13: the flight panel is gone from the round screen; Skip is in the
 // meter's title row instead.
 if($('smSkip'))$('smSkip').hidden=!flying;
 if(!flying){$('flightLabel').textContent='LAST SHOT';return;}
 if(flight.replay||flight.endHold)return;
 $('flightLabel').textContent=flight.result?.puttStroke?'BALL ROLLING':'BALL IN FLIGHT';
}
// The folded line: carry and total, from the same record the grid describes.
function drawShotSummary(record=cardRecord()){
 const el=$('shotSummary');if(!el)return;
 const pick=id=>shotGrid(record,{fields:[id],columns:2}).cells[0];
 const carry=pick('carry'),total=pick('total');
 el.innerHTML=carry.blank?'':`${carry.value}<small> carry</small> · ${total.value}<small> total</small>`;
}
// EVERY FRAME OF A FLIGHT, the tiles that change are rewritten in place -- the
// result group only, and only when what they print has changed. Rebuilding the
// whole grid sixty times a second would also tear a tile out from under a
// finger that was dragging it.
function drawLiveTiles(){
 if(!flight?.record)return;
 const box=$('shotTiles');if(!box)return;
 const record=cardRecord();
 for(const el of box.querySelectorAll('[data-field]')){
  const f=fieldById(el.dataset.field);if(f?.group!=='flight')continue;
  const c=shotGrid(record,{fields:[f.id],columns:2}).cells[0];
  const html=tileInner(c);
  if(el.dataset.shown===html)continue;
  el.dataset.shown=html;el.innerHTML=html;el.classList.toggle('blank',c.blank);
 }
 drawShotSummary(record);
 drawStrokeReport();
}
// The end-of-flight countdown -- "Final lie · playing on in 3s" -- goes in the
// panel's header, which is on screen while the ball is up.
function liveLine(html){const el=$('flightLabel');if(el)el.innerHTML=html;}
// Back to the mat, with the club the player chose still in their hands.
//
// NOT setUpTurn: that picks a club from the distance to the pin and aims at the
// fairway. On a range both are wrong -- moving the green would silently swap
// your club, and the whole point is to hit the same club until you are happy
// with it.
//
// Or to the short game (16 October 2026): a chip from off a green, or a putt on
// one, the distance and the green chosen in Range controls. A club is picked
// for those by the distance, as a hole's turn would; on the mats the club in
// hand stays, unless it is the putter or `pick` asks (a new station).
function setUpRangeTurn(pick=false){
 syncArmed();view.lowerFlag?.();
 const st=rangeStation;let p=null;
 if(st.mode!=='mats'&&greenById(course,st.green)){
  setActiveGreen(course,st.green);view.refreshRangeGreens?.();
  p=st.next??(st.mode==='chip'?chipSpot(course,st.green,st.yards,st.n):puttSpot(course,st.green,st.feet,st.n));
 }
 st.next=null;
 if(!p){const tee=teeOn(playTees(course),round.teeOf(round.active))||Object.values(playTees(course))[0];p={x:tee.x,z:tee.z};}
 round.positions[round.active]={x:p.x,z:p.z};round.teePlaced=true;
 shotShape={...DEFAULT_SHAPE};cancelSwing();rangePlaced=aimTurned=false;
 const toPin=Math.hypot(course.pin.x-p.x,course.pin.z-p.z);
 if(pick||st.mode!=='mats'||$('club').value==='putter'){syncClubs();$('club').value=course.surface(p.x,p.z)==='green'?'putter':nearestClubFor(toPin/YARD);}
 aim=Math.atan2(course.pin.x-p.x,course.pin.z-p.z)*180/Math.PI;
 aimRange=Math.max(.1,toPin);
 view.setBall(p);updateAim();view.setReadingHeading(p,aim);view.setCamera(p,aim);updateHUD();
}

// THE BAG PANEL edits one golfer's bag: whoever is up in a round (any golfer in
// the group can be picked), or the profile it was opened from. Rows are edited
// in place and checked together on Save, because a bag is valid or not as a
// whole -- one putter, distinct names, at most fourteen clubs.
let bagOwner=null,bagReturn=null;
const bagClubsSafe=p=>{try{return Object.values(bagClubs(p.bag??stockBag()));}catch{return Object.values(bagClubs(stockBag()));}};
function renderBag(content){
 const group=appMode==='play'&&round&&!menuBackdrop?round.players.map(profileOf).filter(Boolean):[];
 const owner=findProfile(profiles,bagOwner)||profileOf(round?.player)||group[0]||mainProfile(profiles);
 if(!owner){content.innerHTML='<p class="note">Name a player first: a bag belongs to a golfer\'s profile.</p>';return;}
 bagOwner=owner.id;
 const bag=owner.bag??stockBag();
 const kindOptions=(sel,putter)=>Object.entries(CLUB_KINDS).filter(([k])=>putter?k==='putter':k!=='putter').map(([k,c])=>`<option value="${k}"${k===sel?' selected':''}>${c.label}</option>`).join('');
 const row=c=>`<div class="bag-row" data-id="${escape(c.id)}"><input class="bag-name" aria-label="Club name" maxlength="${MAX_CLUB_NAME}" value="${escape(c.name)}"><select class="bag-kind" aria-label="Kind of club"${c.kind==='putter'?' disabled':''}>${kindOptions(c.kind,c.kind==='putter')}</select><input class="bag-carry" type="number" aria-label="${c.kind==='putter'?'Roll':'Carry'} in yards" min="${c.kind==='putter'?1:10}" max="${c.kind==='putter'?100:400}" step="1" value="${c.carry}"><button class="small-icon bag-remove" aria-label="Take ${escape(c.name)} out of the bag" title="Take it out"${c.kind==='putter'?' disabled':''}><i data-lucide="x"></i></button></div>`;
 const sorted=[...bag].sort((x,y)=>x.kind==='putter'?1:y.kind==='putter'?-1:y.carry-x.carry);
 content.innerHTML='<div class="bag-editor">'+(group.length>1?`<label class="field">Whose bag<select id="bagOwner">${group.map(p=>`<option value="${p.id}"${p.id===owner.id?' selected':''}>${escape(p.name)}</option>`).join('')}</select></label>`:`<p class="bag-owner">${escape(owner.name)}'s bag</p>`)
  +`<p class="note">Name each club, choose what kind it is, and set its full-swing carry. The kind sets how it launches and spins; your carry sets how far. The putter's number is its full-power roll on a level Stimp 10 green. Up to ${MAX_BAG} clubs. Distances are for level ground in still air; slope, wind, lie and your flight profile still move the shot.</p>`
  +`<div class="bag-head"><span>Club</span><span>Kind</span><span>Yards</span><span></span></div><div class="bag-list" id="bagList">${sorted.map(row).join('')}</div>`
  +`<button class="secondary" id="bagAdd"><i data-lucide="plus"></i> Add a club</button>`
  +`<p class="field-error" id="playError"></p><button class="primary" id="saveBag">Save bag</button><button class="secondary" id="resetBag">Restore the stock bag</button></div>`;
 icon();
 // Opened from the profile page the sheet keeps that page's scroll; start at the top.
 for(const el of [content,content.parentElement])if(el)el.scrollTop=0;
 const list=$('bagList');
 const rows=()=>[...list.querySelectorAll('.bag-row')];
 const read=()=>rows().map(r=>({id:r.dataset.id,name:r.querySelector('.bag-name').value,kind:r.querySelector('.bag-kind').value,carry:Number(r.querySelector('.bag-carry').value)}));
 const wire=r=>{
  const kind=r.querySelector('.bag-kind'),name=r.querySelector('.bag-name'),carry=r.querySelector('.bag-carry');
  let was=kind.value;
  // A club still wearing its kind's name and distance follows a change of kind;
  // one the player has named or measured keeps what they typed.
  kind.onchange=()=>{const from=CLUB_KINDS[was],to=CLUB_KINDS[kind.value];
   if(name.value.trim()===from.label)name.value=to.label;
   if(Number(carry.value)===from.carry)carry.value=to.carry;was=kind.value;};
  r.querySelector('.bag-remove').onclick=()=>{r.remove();count();};
 };
 const count=()=>{$('bagAdd').disabled=rows().length>=MAX_BAG;};
 rows().forEach(wire);count();
 $('bagAdd').onclick=()=>{
  const have=new Set(read().map(c=>c.kind)),names=new Set(read().map(c=>c.name.trim().toLowerCase()));
  const kind=Object.keys(CLUB_KINDS).find(k=>k!=='putter'&&!have.has(k))??'iron7';
  let name=CLUB_KINDS[kind].label,n=2;while(names.has(name.toLowerCase()))name=`${CLUB_KINDS[kind].label} ${n++}`;
  const holder=document.createElement('div');holder.innerHTML=row({id:'',name,kind,carry:CLUB_KINDS[kind].carry});
  const r=holder.firstElementChild,putter=rows().find(x=>x.dataset.id==='putter');
  list.insertBefore(r,putter??null);icon();wire(r);count();r.querySelector('.bag-name').focus();r.querySelector('.bag-name').select();
 };
 if($('bagOwner'))$('bagOwner').onchange=()=>{bagOwner=$('bagOwner').value;renderBag(content);};
 $('saveBag').onclick=()=>{try{
  setProfileBag(profiles,owner.id,read());syncClubs();updateHUD();updateAim();sendPlayer();
  toast(`${owner.name}'s bag is saved.`);
  if(bagReturn==='profile'){bagReturn=null;viewingProfile=owner.id;profileHubTab='Bag';openPanel('profile');}else renderBag(content);
 }catch(e){$('playError').textContent=e.message;}};
 $('resetBag').onclick=()=>{list.innerHTML=stockBag().map(row).join('');icon();rows().forEach(wire);count();};
}
function openPlaySettings(name,content){
 if(name==='shotdata'){
  // WHAT THE SHOT PANEL SHOWS, AND HOW MANY ACROSS. The list is built from the
  // field registry rather than typed out here, so a field added in shot-data.js
  // appears in this panel without anyone remembering to add it twice.
  //
  // THREE SETS: playing by hand, playing off an armed monitor, and a phone are
  // chosen separately (shot-data.js). The panel opens on the set in force and
  // can be switched to edit another; saving another set leaves the screen alone.
  const mode=shotDataEditing??tileSet(),most=maxFields(mode);
  const prefs=mode===tileSet()?shotPrefs:loadShotData(mode);
  const chosen=new Set(prefs.fields);
  const group=g=>{
   const fields=SHOT_FIELDS.filter(f=>f.group===g.id);
   return `<div class="control-card"><h4 class="shot-field-group">${escape(g.label)}</h4>`
    +fields.map(f=>`<label class="check"><input type="checkbox" data-field="${f.id}"${chosen.has(f.id)?' checked':''}> ${escape(f.label)}${f.unit?` <small>${escape(f.unit)}</small>`:''}</label>`).join('')
    +`</div>`;
  };
  content.innerHTML=`<p>Pick the numbers the shot panel shows: live while the ball flies, and kept until the next shot. Each number is a tile of its own: drag it anywhere on the course and it stays there. The five the game actually plays from are ball speed, launch angle, launch direction, spin and spin axis; everything else is extra your launch monitor may send, or what our flight model made of the shot.</p>
  <label class="field">Numbers for<select id="shotMode"><option value="hand"${mode==='hand'?' selected':''}>Playing by hand</option><option value="monitor"${mode==='monitor'?' selected':''}>Launch monitor (armed)</option><option value="phone"${mode==='phone'?' selected':''}>On a phone (three at most)</option></select></label>
  <p class="note">Each keeps its own tiles, and the tiles keep their own places for each. A phone shows three across the top of the screen, whichever way you play.${mode===tileSet()?'':' You are editing a set that is not on screen right now.'}</p>
  <p class="note" id="shotFieldCount"></p>
  ${FIELD_GROUPS.map(group).join('')}
  <p class="research-label">Club numbers need a monitor that sends them; a keyboard shot leaves those tiles blank rather than filling them with zeros. Face to path is worked out from face and path, because no monitor sends it.</p>
  <button class="secondary" id="shotFieldsReset">Back to the standard set</button>`;
  const count=()=>{
   const n=content.querySelectorAll('input[data-field]:checked').length;
   $('shotFieldCount').textContent=`${n} of ${most} tiles used.`+(n>=most?` That is the most ${mode==='phone'?'a phone':'the screen'} holds.`:'');
   // Ticking one past the limit would silently drop one on save, which reads as
   // the checkbox not working. Refused at the tick instead.
   for(const el of content.querySelectorAll('input[data-field]'))el.disabled=n>=most&&!el.checked;
  };
  // Saves the set being edited; only the set in force reaches the screen.
  const keep=next=>{const saved=saveShotData(next,mode);if(mode===tileSet()){shotPrefs=saved;refreshShotGrid();}return saved;};
  let current=prefs;
  const apply=()=>{
   // THE ORDER IS THE PLAYER'S: the tiles they already had keep the order they
   // dragged them into, and a newly ticked one joins the end. Ticking used to
   // put everything back in the registry's order, which once tiles could be
   // dragged would have undone the arrangement every time a box was ticked.
   const on=id=>content.querySelector(`input[data-field="${id}"]`)?.checked;
   const fields=[...current.fields.filter(on),...SHOT_FIELDS.map(f=>f.id).filter(id=>on(id)&&!current.fields.includes(id))];
   current=keep({fields,columns:current.columns});
   count();
  };
  for(const el of content.querySelectorAll('input[data-field]'))el.onchange=apply;
  $('shotMode').onchange=()=>{shotDataEditing=$('shotMode').value;renderPanel(name,content);};
  $('shotFieldsReset').onclick=()=>{
   keep({fields:standardFields(mode),columns:DEFAULT_COLUMNS});
   renderPanel(name,content);
  };
  count();
 }else if(name==='bag'){
  renderBag(content);
 }else if(name==='flight'){
  // Turf only. The ball-flight half of this panel moved to Shot shape, where the
  // per-shot shape controls already lived -- how the ball leaves the club and how
  // far it then runs are two different subjects, and they were sharing one form
  // and one save button.
  content.innerHTML=`<p>The course as it plays today. Three things, each changed the moment you move it, for every shot from here on.</p><label class="field">Course conditions<select id="turfConditions">${Object.entries(CONDITION_PRESETS).map(([k,p])=>`<option value="${k}">${p.label} · ${p.line}</option>`).join('')}<option value="custom">Your own mix · set each below</option></select></label><label class="field">Green speed<select id="turfStimp">${stimpOptions()}</select></label><label class="field">Green firmness<select id="turfGreens">${firmnessOptions('green')}</select></label><label class="field">Fairway firmness<select id="turfFairways">${firmnessOptions('course')}</select></label><p class="note"><strong>Green speed</strong> is the Stimpmeter reading: how many feet a ball rolls on the level from a standard release. It decides how far a putt and a chip run.</p><p class="note"><strong>Green firmness</strong> is the landing: how high a ball bounces, whether it holds, and whether a spinning wedge stops, hops on or comes back. A firm green is a tournament green, dried and rolled; a soft one holds almost anything.</p><p class="note"><strong>Fairway firmness</strong> does the same for tees, fairways and rough: how many times a drive bounces and how far it runs.</p>`;
  wireConditions('turf',()=>toast('Course conditions changed.'));
 }else{
  const p=playerPutting();content.innerHTML=`<p>Choose how to finish the hole. Automatic putting applies only to a ball resting on this hole’s green.</p><label class="field">Putting mode<select id="puttingMode">${PUTTING_MODES}</select></label><div id="putting-distances">${puttingFields('putting',p)}</div><p class="field-error" id="playError"></p><button class="primary" id="savePutting">Apply putting mode</button>`;$('puttingMode').value=p.mode;
  const explain=()=>showPuttingFields('putting',$('puttingMode').value);$('puttingMode').onchange=explain;explain();
  $('savePutting').onclick=()=>{try{puttingGuard();applyPutting(readPutting('putting'));save();updateHUD();closePanel();toast('Putting mode saved. Existing scores stay as recorded.');}catch(e){$('playError').textContent=e.message;}};
 }
}
function beginDrop(){
 // A free drop moves a ball by hand, which a shared round cannot check
 // (online play, PLACED).
 if(online?.phase==='playing'){toast('No free drops online: play it where it lies, or take relief.');return;}
 // A ball waiting for penalty relief is the golfer's choice to make, not one a
 // free drop should make for them.
 if(round.relief){toast('Choose where to take relief first.');return;}
 if(flight||round.holeComplete||round.scrambleSelection||round.candidates.length){toast('Finish this shot or choose the team lie first.');return;}
 // A DROP PUTS THE TOOLS WINDOW AWAY. The drop is where Sim drop is pressed, so the
 // Tools window was always open at this moment -- and on a phone held sideways
 // it sat squarely on the drop bar, over "Place ball", the one button needed
 // next. Found by the smoke test's phone journey, which could not reach it.
 // Since 5 December 2026 that is the Tools & settings window, closed whole.
 if(popups?.isOpen('settings'))popups.close('settings');
 closePanel();dropState={origin:{...round.position},candidate:{...round.position},mode:view.config.mode};$('dropBar').hidden=false;keys.clear();
 view.config.mode='free';view.wasFree=true;const p=course.toWorld(round.position);view.targetPos.set(p.x,world.height(p.x,p.z)+50,p.z-30);view.freeYaw=0;view.freePitch=-1.03;view.updateFreeLook();updateExplorer();$('world').classList.add('dropping');previewDrop(round.position);updateHUD();
}
function previewDrop(p,fields=true){if(!dropState)return;dropState.candidate={x:p.x,z:p.z};view.setBall(p);if(fields){$('dropX').value=((p.x-dropState.origin.x)/YARD).toFixed(2);$('dropZ').value=((p.z-dropState.origin.z)/YARD).toFixed(2);}const w=course.toWorld(p),valid=Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(w.x)<=world.halfX&&Math.abs(w.z)<=world.halfZ;$('confirmDrop').disabled=!valid;$('dropSummary').textContent=valid?`${course.surface(p.x,p.z)} · ${(Math.hypot(p.x-course.pin.x,p.z-course.pin.z)/YARD).toFixed(1)} yd to hole · no penalty`:'Choose a point within the generated course.';drawMap($('map'),course,p,[],true,view.camera.position,flight||dropState?null:aimPoint,view.elapsed);}
function endDrop(){const mode=dropState.mode;dropState=null;$('dropBar').hidden=true;$('world').classList.remove('dropping');view.config.mode=mode;setUpTurn();updateExplorer();save();}
function cancelDrop(){if(!dropState)return;endDrop();toast('Drop cancelled. Your original lie is unchanged.');}
// PENALTY RELIEF, CHOSEN ON THE COURSE. A ball in water or out of bounds waits
// in the round (`round.relief`) for the golfer's choice; relief.js says what the
// Rules allow and where, and this bar shows each option where it would put the
// ball. The rules live in relief.js, the strokes in game.js: nothing here
// decides either.
let reliefChoice=0,reliefBack=0,reliefList=[];
// The course as relief.js needs it (relief-ground.js, shared with the
// computer golfers since 17 November 2026).
const reliefGround=()=>sharedReliefGround(course);
const reliefWhere=p=>{const s=course.surface(p.x,p.z),yd=Math.round(Math.hypot(course.pin.x-p.x,course.pin.z-p.z)/YARD);return `${yd} yd to the hole · ${({semi:'semi-rough',fringe:'fringe',tee:'tee',sand:'bunker'})[s]||(isGround(s)?GROUNDS[s].word:s)}`;};
function beginRelief(){
 if(!round.relief)return;
 endPick();reliefBack=0;
 reliefList=reliefOptions(reliefGround(),round.relief,course.pin,{outRule:round.outOfBounds,back:reliefBack});
 // ONLINE, THE CHOICE IS THE BALL'S OWNER'S, and the round the host's: a
 // guest waits for the host to apply an option that is no choice, and for
 // anyone else's choice; the host waits for a guest's (onlineHostRelief).
 if(online?.phase==='playing'){
  const r=round.relief,mine=seatHere(r.player),who=round.players[r.player]?.name||'Player';
  if(online.role==='guest'&&(reliefList.length===1||!mine)){endRelief();if(!mine)toast(`${who} is taking relief.`);return;}
  if(online.role==='host'&&!mine&&reliefList.length>1){endRelief();toast(`${who} is choosing their relief.`);return;}
 }
 // ONE OPTION IS NOT A CHOICE. Out of bounds under the Rules of Golf is stroke
 // and distance and nothing else, and water with no dry ground in reach leaves
 // only that too: it is applied, and said, rather than offered as a menu of one.
 if(reliefList.length===1){
  const r=round.relief;
  takeReliefOption(reliefList[0],r.hazard==='Water'?'No dry ground within the rules, so stroke and distance: one penalty stroke, from where you hit.':'Out of bounds: one penalty stroke, and play again from where you hit.');
  return;
 }
 reliefChoice=0;
 // The lateral drop first when there is one: it is the option most golfers take
 // and usually the best ball. Stroke and distance is always last in reach.
 const side=reliefList.findIndex(o=>o.id==='lateral'||o.id==='e5');
 if(side>=0)reliefChoice=side;
 showRelief();
 computerChoosesRelief();
}
function showRelief(){
 const r=round.relief;if(!r||!reliefList.length)return endRelief();
 const o=reliefList[reliefChoice],who=round.players[r.player]?.name||'Player';
 $('reliefBar').hidden=false;
 $('reliefTitle').textContent=r.hazard==='Water'?`${who}'s ball is in the water`:`${who}'s ball is out of bounds`;
 $('reliefNote').textContent=r.hazard==='Water'
  ?'A penalty area: choose your relief. Every option is one penalty stroke.'
  :'Out of bounds: play again for one penalty stroke, or drop near where it went out for two (Local Rule E-5).';
 $('reliefOptions').innerHTML=reliefList.map((x,i)=>`<button class="relief-option${i===reliefChoice?' active':''}" data-relief="${i}" aria-pressed="${i===reliefChoice}">`
  +`<strong>${escape(x.label)} <em>+${x.penalty}</em></strong><small>${escape(x.detail)}</small><span>${escape(reliefWhere(x.spot))}</span></button>`).join('');
 $('reliefOptions').querySelectorAll('[data-relief]').forEach(b=>b.onclick=()=>{reliefChoice=Number(b.dataset.relief);showRelief();});
 // Back on the line has no limit on how far back, so the golfer can walk it
 // back to a yardage they like; the other options are a single best spot.
 $('reliefBackRow').hidden=o.id!=='line';
 $('reliefBackText').textContent=reliefBack?`${Math.round(reliefBack/YARD)} yd further back`:'Nearest dry ground';
 $('reliefCloser').disabled=reliefBack<=0;
 // The ball where it would be dropped, and the camera behind it looking at the
 // hole -- the view the next shot is played from.
 view.setBall(o.spot);view.aimLine.visible=false;view.aimRing.visible=false;
 view.setCamera(o.spot,Math.atan2(course.pin.x-o.spot.x,course.pin.z-o.spot.z)*180/Math.PI,false);
 redrawMap();updateHUD();
}
function moveReliefBack(by){
 const next=Math.max(0,reliefBack+by),opts=reliefOptions(reliefGround(),round.relief,course.pin,{outRule:round.outOfBounds,back:next});
 const line=opts.find(o=>o.id==='line');
 if(!line){toast('There is no playable ground further back on that line.');return;}
 reliefBack=next;reliefList=reliefList.map(o=>o.id==='line'?line:o);showRelief();
}
function endRelief(){$('reliefBar').hidden=true;reliefList=[];}
function takeReliefOption(o,message){
 // A guest's choice goes to the host, whose round takes it and comes back.
 if(online?.role==='guest'&&online.phase==='playing'&&round.relief){if(!online.session.relief({seat:round.relief.player,hole:round.hole,id:o.id,back:o.id==='line'?reliefBack:0})){toast(ONLINE_NOT_SENT);return;}endRelief();toast(`${o.label}: sent.`);return;}
 try{round.takeRelief(o,course.pin);}catch(e){toast(e.message);return;}
 endRelief();save();
 toast(message||`${o.label}: ${o.penalty} penalty stroke${o.penalty===1?'':'s'}.`);
 if(round.scrambleSelection){beginPick();updateHUD();}else setUpTurn();
}
function confirmDrop(){if(!dropState||$('confirmDrop').disabled)return;try{round.simDrop(dropState.candidate);endDrop();toast('Sim drop placed. No penalty added.');}catch(e){toast(e.message);}}

// The group as the round panel currently describes it. Hole count is not here:
// a course owns that, so the two can never disagree.
function readGroup(){return {players:readDraft(),mode:$('roundMode').value,tee:$('roundTee').value,outOfBounds:$('roundOB')?.value||Round.defaultOutOfBounds,playOrder:validPlayOrder($('roundOrder')?.value)?$('roundOrder').value:Round.defaultPlayOrder,monitorLie:$('roundMonLie')?$('roundMonLie').value!=='off':Round.defaultMonitorLie,handicaps:$('roundNet')?.value==='net',
 // The par 3 tees: the picker's choice; mid-round (disabled) the round's own; none offered
 // (the course of the week, a friend's challenge) is off.
 shortTees:$('roundShortTees')?($('roundShortTees').disabled?!!round.shortTees:$('roundShortTees').value==='on'):false};}
// Guarded at the entrance rather than at each call site: this is reachable from
// the library panel, which opens in the studio too, and it used to walk straight
// out of an unsaved landscape without a word.
// `name` is what the course is CALLED, and it rides beside the settings all the
// way in. A course out of the library brings its own; anything generated on the
// spot is named by the suggestion for its seed, so there is no such thing as an
// unnamed course in play any more -- the card, the save button and the course
// code all had to invent something when there was.
// `quiet`: a practice challenge's course -- nothing is saved while it grows,
// set only once the build really starts (a guard answered "Stay" never starts it).
// `wind` and `weather`: the round's air (stroke-wind.js `roundAir`: what a
// kind of round keeps fixed, or the player's choices). Given nothing, the
// round plays the player's own Wind and Weather from Play's Rules step
// (`playerAir`), from a bearing of its own (*THE ROUND'S WIND*).
// `season`: the round's season; given nothing, the player's own pick
// (`seasonPick`), whatever kind of round this is (looks only). The lab and the
// owner's landscape tour pass 'summer'.
function startRoundOn(courseSettings,group,name,{quiet=false,wind,weather,season=seasonPick}={}){
 return new Promise(resolve=>{
  const air=wind===undefined?playerAir():{wind,weather};
  const go=()=>{challengeStarting=quiet;return buildRoundOn(courseSettings,group,name,air.wind,air.weather,season).finally(()=>{challengeStarting=false;}).then(resolve);};
  if(appMode==='studio')return guardStudio(go);
  if(appMode==='play')return guardRound(go);
  go();
 });
}
// The driving range. One flat rectangle, no round, no score -- you stand on a mat
// and hit, and the only thing that comes back is what the ball did.
async function enterRange(options={}){
 rememberPutting();hideForecast();
 const fresh=new Round({players:options.players||round.players,mode:'stroke',putting:{mode:'holeout'}});
 await whileGenerating('Opening the range…',async report=>{
  leaveBackdrop();pendingRound=null;staleGenerator=false;rangeMode=true;
  // The centre mat. placeTee honours round.tee and the default is blue, which
  // here is the left-hand station -- the ball would set up off the middle of a
  // field whose whole point is that it is symmetrical about the centre line.
  fresh.tee='white';
  rangeShots=[];resetTrails();dispersion=[];
  Object.assign(rangeStation,{mode:'mats',next:null,n:0});
  challenge=null;round=fresh;
  rememberCourse();
  settings={...RANGE_SETTINGS,
   // The bench is built to order: `difficulty` above 0 gives a green with a
   // smooth tilt, which is how break is tested, and `seed` pins the shape so a
   // measurement can be repeated. Both are generation keys, so `loadCourse`
   // regrows rather than reusing the cached flat field.
   ...(options.difficulty!==undefined?{greenDifficulty:options.difficulty}:{rangeCentre:rangeGreensPref.centre}),
   // The greens as the player last set them up (range.js, device-local). The
   // bench's `difficulty` still means a contoured centre green, from its seed.
   rangeShort:rangeGreensPref.short,
   ...(options.seed?{seed:options.seed}:{}),
   turf:turfConfig({...(RANGE_SETTINGS.turf||{}),
    ...(options.firmness!=null?{greenFirmness:options.firmness}:{}),
    ...(options.stimp?{stimp:options.stimp}:{})}),
   rangeGreen:options.green??rangeGreenPref};
  // No wind on the range, as always (*THE ROUND'S WIND*).
  mintWind(settings,fresh,RANGE_WIND);
  closePanel();loadCourse();
  // The green-reading tools OFF, whatever the player last left them on.
  // They are a putting aid and the range green is dead flat, so the slope grid
  // paints the whole surface "under 1%" and the heat map paints it all "lower
  // ground" -- both of which are a featureless blue disc that reads as a bug
  // rather than as a target. The lab wants them on; the range never does.
  Object.assign(view.config,{greenGrid:false,greenFlow:false,greenHeat:false});
  view.setGreenReading();
  await prepareWorld(report);
  setMode('play');
 });
 // The cached world keeps whatever green position it was left with, so the
 // slider is re-pointed at the hole rather than the other way round.
 showRangeResult();
 // The cached world keeps whatever green position it was left with, so the box
 // is pointed at the hole rather than the other way round.
 rangeGreenPref=rangeGreenYards(course.settings);
 // A range challenge (challenges.js) opens no range tools: it says what to do itself.
 if(options.challenge)return;
 // Not opened by itself (UI/UX pass, 21 October 2026): it covered the field
 // the moment you arrived. R or the RANGE tool opens it.
 toast(`Range open · green at ${Math.round(rangeGreenPref)} yd · R for the range controls`);
}
let rangeMode=false;
// THE CHALLENGE IN PLAY (Phase 7; challenges.js): closest to the pin, long
// drive or up and down -- a practice game on a real hole, null otherwise. Like
// the range it keeps no card, no history and no round XP: `save`,
// `syncProfile` and `recordProfileShot` all stand aside, and `finishShot`
// hands every ball to `challengeShot`. Skins, once a challenge, is a round
// format (`round.mode`) and never sets this.
let challenge=null,challengeStarting=false;
// Remembered for the next visit within this session. The world cache key leaves
// `rangeGreen` out on purpose -- moving the green must not throw the landscape
// away -- so a re-entry reuses the cached world and finds the green wherever it
// was left; this keeps a REBUILT world agreeing with that.
let rangeGreenPref=DEFAULT_GREEN_YARDS;
// Move the green and carry everything that reads it along: the painted surface
// through the cup atlas, the flag and cup meshes, the aim line and the HUD.
function setRangeGreen(yards){
 if(!rangeMode||!course?.range)return;
 const y=Math.min(GREEN_RANGE[1],Math.max(GREEN_RANGE[0],yards));
 // TWO PATHS, and the difference is not cosmetic. A flat green is four floats in
 // the cup atlas and slides in place. A CONTOURED one cannot be slid at all --
 // its shape is baked into the world's height field, so sliding it would paint
 // the green in a new place on top of the old green's contours, and the ball
 // would break to a slope that is no longer under it. That one rebuilds.
 //
 // `greenDifficulty` is a generation key, so clearing `worldKey` is what makes
 // `loadCourse` actually regrow rather than reuse the cached world.
 if(shapes(centreSetup(settings))){rangeGreenPref=settings.rangeGreen=y;worldKey='';loadCourse();}
 else{rangeGreenPref=settings.rangeGreen=moveRangeGreen(course,y);view.setRangeGreen();}
 updateAim();updateHUD();
 // `slider()` names its readout <id>Value, and the window may be closed.
 const out=$('rangeGreenValue');if(out)out.textContent=`${Math.round(rangeGreenPref)} yd`;
 save();
}
// The range box stands open for as long as the range does. It is a tool window
// like any other -- draggable, and it remembers where it was put -- but it is
// opened for the player rather than waiting to be found, because a practice
// ground with one control should not hide it behind a menu.
function openRangeBox(){if(popups&&!popups.isOpen('range'))openPanel('range');}
function closeRangeBox(){popups?.close('range');}
// Re-drawn in place when something in it changes; a closed box stays closed.
function renderRangeBox(){if(popups?.isOpen('range'))openPanel('range');}

// THE RANGE'S STATIONS AND GREENS (16 October 2026).
//
// Where the next ball is played from: the mats, a chip, or a putt. A chip or a
// putt is on the short-game green or the centre green, from a distance the
// player sets; "a new spot every ball" walks round the cup, and "play it out"
// keeps putting from where the last ball stopped until it drops (then back to
// the spot). The greens' set-ups are device-local, like the shot lines.
let rangeGreensPref=loadRangeSetup();
const rangeStation={mode:'mats',green:'short',yards:CHIP_YARDS.def,feet:PUTT_FEET.def,fresh:false,playOut:true,n:0,next:null};
const onMat=()=>rangeMode&&rangeStation.mode==='mats';
const RANGE_AIM_REACH=12;
const nearestClubFor=yards=>Object.entries(clubs).filter(([id])=>id!=='putter').sort((a,b)=>Math.abs(a[1].carry-yards)-Math.abs(b[1].carry-yards))[0][0];
const rangeGreenLabel=g=>!g?'—':g.kind==='target'?`${g.yards}`:g.id==='centre'?'Centre':'Short';
// From the mats, aiming IS choosing: the green nearest the aim point becomes
// the one played to, so its cup is the live one and the card reads its yardage.
function followAimGreen(){
 const g=nearestGreen(course,aimPoint);
 // Within RANGE_AIM_REACH of its edge: an aim down the middle at 100 yards is
 // not an aim at the 100 target thirty metres to the side. PLACED.
 if(!g||g.id===course.active||greenDistance(g,aimPoint.x,aimPoint.z)>RANGE_AIM_REACH)return;
 setActiveGreen(course,g.id);view.refreshRangeGreens?.();updateHUD();
}
function rangeAfterShot(result){
 const st=rangeStation,holed=!!result.holed&&!result.hazard;
 if(holed)toast(st.mode==='putt'?'Holed.':`In the hole · ${activeGreen(course)?.name??'the cup'}.`);
 if(st.mode==='mats')return;
 const end=result.end;
 if(st.playOut&&!holed&&!result.hazard&&Math.hypot(end.x-course.pin.x,end.z-course.pin.z)<40*YARD){st.next={x:end.x,z:end.z};return;}
 if(st.fresh)st.n++;
}
function setRangeStation(patch){
 if(!rangeMode||!course?.greens||flight)return;
 Object.assign(rangeStation,patch,{next:null});
 if('mode' in patch&&patch.mode==='mats'){setActiveGreen(course,'centre');view.refreshRangeGreens?.();}
 setUpRangeTurn(true);updateExplorer();renderRangeBox();
}
// A green's set-up changed. Slope, fall, contour or a new random green change
// the ground, so the range regrows under the loading cover (it is one hole: a
// moment); a new cup is a few floats and a flag, like sliding a flat green.
async function setRangeSetup(id,patch){
 if(!rangeMode||!course?.greens||flight)return;
 const key=id==='centre'?'centre':'short';
 rangeGreensPref=saveRangeSetup({...rangeGreensPref,[key]:{...rangeGreensPref[key],...patch}});
 settings.rangeCentre=rangeGreensPref.centre;settings.rangeShort=rangeGreensPref.short;
 // An explicit set-up replaces the bench's old difficulty request.
 if(key==='centre')settings.greenDifficulty=0;
 // Asked of the key rather than of the patch: the bench's old difficulty
 // request is shaped ground too, and an explicit set-up replacing it regrows.
 if(worldKeyFor(settings)!==worldKey){
  await whileGenerating('Shaping the green…',async report=>{await prepareWorld(report);loadCourse();});
 }else if('cup' in patch){moveCup(course,id,rangeGreensPref[key].cup);view.refreshRangeGreens?.();setUpRangeTurn();}
 renderRangeBox();save();
}
// A one-line description of each green, for the report.
function rangeGreensText(){
 const one=(name,s,extra='')=>`${name}${extra}: ${SLOPE_NAMES[s.slope].toLowerCase()}${s.slope==='ltr'||s.slope==='rtl'?` at ${s.tilt}%`:s.slope==='random'?` (contour ${s.contour})`:''}`;
 return [one('Centre green',centreSetup(settings),` at ${Math.round(rangeGreenYards(settings))} yd`),one('Short-game green',shortSetup(settings)),'Targets at 50 to 300 yd: flat, each its number from the centre mat'];
}
function exportRangeCsv(){
 if(!rangeShots.length){toast('Hit a ball first: there is nothing to export yet.');return;}
 download(`fairway-range-${new Date().toISOString().slice(0,10)}.csv`,sessionCsv(rangeShots),'text/csv');
}
function exportRangeReport(){
 if(!rangeShots.length){toast('Hit a ball first: there is nothing to report yet.');return;}
 download(`fairway-range-${new Date().toISOString().slice(0,10)}.pdf`,sessionReport({shots:rangeShots,when:new Date(),place:course?.bio?.name,greens:rangeGreensText()}),'application/pdf');
}
// THE RANGE CONTROLS. Everything the range has: where you hit from, both
// greens' set-ups, and the session's lines, map and exports.
function renderRangePanel(content){
 const keep=content.scrollTop;
 const st=rangeStation,c=centreSetup(settings),q=shortSetup(settings),yards=Math.round(rangeGreenYards(settings));
 const tab=(k,label)=>`<button class="panel-tab${st.mode===k?' active':''}" data-station="${k}" aria-pressed="${st.mode===k}">${label}</button>`;
 const shape=(id,name,s)=>`<label class="field">Slope<select id="${id}Slope" aria-label="${name} slope">${SLOPES.map(k=>`<option value="${k}"${s.slope===k?' selected':''}>${SLOPE_NAMES[k]}</option>`).join('')}</select></label>`
  +(s.slope==='ltr'||s.slope==='rtl'?slider(`${id}Tilt`,'Fall across the green',s.tilt,TILT.min,TILT.max,'%',TILT.step):'')
  +(s.slope==='random'?slider(`${id}Contour`,'Contour',s.contour,CONTOUR.min,CONTOUR.max,'',CONTOUR.step):'')
  +`<div class="split">${s.slope==='random'?`<button class="secondary" id="${id}New">New green</button>`:''}<button class="secondary" id="${id}Cup">New cup</button></div>`;
 content.innerHTML=`<div class="range-box"><h4 class="range-head">Hit from</h4><div class="panel-tabs range-station" role="group" aria-label="Hit from">${tab('mats','Mats')}${tab('chip','Chip')}${tab('putt','Putt')}</div>`
  +(st.mode==='mats'?`<p class="note">Aim at a target and it becomes the green you are playing to: its cup is live and the card reads its distance. Every target is its number from the centre mat.</p>`
   :`<label class="field">Green<select id="rangeStationGreen" aria-label="Which green"><option value="short"${st.green==='short'?' selected':''}>Short-game green</option><option value="centre"${st.green==='centre'?' selected':''}>Centre green</option></select></label>`
    +(st.mode==='chip'?slider('rangeChip','Chip from',st.yards,CHIP_YARDS.min,CHIP_YARDS.max,' yd',CHIP_YARDS.step):slider('rangePutt','Putt from',st.feet,PUTT_FEET.min,PUTT_FEET.max,' ft',PUTT_FEET.step))
    +`<label class="check"><input type="checkbox" id="rangePlayOut"${st.playOut?' checked':''}> Play it out until it drops</label>`
    +`<label class="check"><input type="checkbox" id="rangeFresh"${st.fresh?' checked':''}> A new spot every ball</label>`
    +`<button class="secondary" id="rangeNewSpot">New spot</button>`
    +(st.mode==='chip'?`<p class="note">Measured to the cup. A chip asked for from closer than the green allows starts just off its edge.</p>`:''))
  +`<h4 class="range-head">Centre green</h4>${slider('rangeGreen','Distance',yards,GREEN_RANGE[0],GREEN_RANGE[1],' yd',5)}${shape('rangeCentre','Centre green',c)}`
  +(shapes(c)?`<p class="note">A green with a slope is grown into the ground, so moving it rebuilds the range when you let go of the slider.</p>`:'')
  +`<h4 class="range-head">Short-game green</h4><p class="note">Beside the mats on your right, about 90 yards out: chip and putt to it from Hit from, or aim at it from the mats.</p>${shape('rangeShort','Short-game green',q)}`
  +`<h4 class="range-head">This session</h4>${slider('rangeLines','Shot lines kept',shotLinePref,0,SHOT_LINE_MAX,'',1)}<label class="check"><input type="checkbox" id="rangeDispersion"${showDispersion?' checked':''}> Dispersion on the map</label><div id="dispersionLegend"></div>`
  +`<div class="split"><button class="secondary" id="rangeCsv"${rangeShots.length?'':' disabled'}><i data-lucide="sheet"></i> Export CSV</button><button class="secondary" id="rangePdf"${rangeShots.length?'':' disabled'}><i data-lucide="file-text"></i> PDF report</button></div>`
  +`<p class="note">The CSV is every shot's numbers, for a spreadsheet. The PDF report adds each club's averages and spread, a chart of where the full shots went, the short game, and every shot. Shot lines are the tracers left on the field; zero clears them.</p></div>`;
 // The 1.0 layout: two columns, the session by club, the lab tools (ui-range-controls.js).
 buildRangeControls(content,{rows:sessionRows(clubTable(rangeShots)),balls:rangeShots.length,golfers:new Set(rangeShots.map(s=>s.player??0)).size,openLab:()=>openPanel('lab')});
 content.scrollTop=keep;
 for(const b of content.querySelectorAll('[data-station]'))b.onclick=()=>setRangeStation({mode:b.dataset.station});
 const on=(id,ev,fn)=>{const el=content.querySelector('#'+id);if(el)el[ev]=fn;};
 on('rangeStationGreen','onchange',e=>setRangeStation({green:e.target.value}));
 on('rangeChip','onchange',e=>setRangeStation({yards:Number(e.target.value)}));
 on('rangePutt','onchange',e=>setRangeStation({feet:Number(e.target.value)}));
 on('rangePlayOut','onchange',e=>{rangeStation.playOut=e.target.checked;});
 on('rangeFresh','onchange',e=>{rangeStation.fresh=e.target.checked;});
 on('rangeNewSpot','onclick',()=>setRangeStation({n:rangeStation.n+1}));
 // A flat green slides as the slider moves; a shaped one rebuilds once, on release.
 on('rangeGreen','oninput',e=>{const v=Number(e.target.value);if(shapes(centreSetup(settings))){const out=$('rangeGreenValue');if(out)out.textContent=`${v} yd`;}else setRangeGreen(v);});
 on('rangeGreen','onchange',e=>{if(shapes(centreSetup(settings)))setRangeGreen(Number(e.target.value));});
 for(const [id,key] of [['rangeCentre','centre'],['rangeShort','short']]){
  const now=key==='centre'?c:q;
  on(id+'Slope','onchange',e=>setRangeSetup(key,{slope:e.target.value}));
  on(id+'Tilt','onchange',e=>setRangeSetup(key,{tilt:Number(e.target.value)}));
  on(id+'Contour','onchange',e=>setRangeSetup(key,{contour:Number(e.target.value)}));
  on(id+'New','onclick',()=>setRangeSetup(key,{seed:now.seed+1,cup:0}));
  on(id+'Cup','onclick',()=>setRangeSetup(key,{cup:now.cup+1}));
 }
 // Applied to the field as it is dragged, so the number is chosen by looking at
 // the field rather than by guessing what 25 lines looks like.
 on('rangeLines','oninput',()=>{shotLinePref=saveShotLines(Number($('rangeLines').value));view.setShotHistory?.(visibleTrails());});
 on('rangeDispersion','onchange',()=>{showDispersion=$('rangeDispersion').checked;refreshDispersion();drawDispersionLegend();redrawMap();});
 on('rangeCsv','onclick',exportRangeCsv);
 on('rangePdf','onclick',exportRangeReport);
 refreshDispersion();drawDispersionLegend();redrawMap();icon();
}
let labState=null;
// Fire the five launch-monitor numbers exactly as shown, and nothing else.
//
// `takeShot` refuses a manual swing while the lab is open, because club, aim and
// power decide nothing here. It does NOT refuse a shot carrying data -- that is
// a real ball described by real numbers, and watching those is what the bench is
// for. This is the same door the launch monitor will come through.
// Accepts what the launch monitor actually sends, or five bare numbers.
//
// The monitor speaks GSPro Open Connect v1 -- a JSON object with a `BallData`
// block -- and `parseLaunchMessage` has understood that all along; this just
// gives it a door in the lab. The five-number shorthand is for typing a test
// case by hand, in the order the panel lists them.
function labParse(text){
 const raw=String(text??'').trim();
 if(!raw)throw Error('Paste a shot, or type: ball speed, launch, direction, spin, axis');
 if(raw.startsWith('{')){
  let shot;
  try{shot=parseLaunchMessage(raw);}catch(e){throw Error('Open Connect: '+e.message);}
  if(!shot)throw Error('That message carries no ball data (heartbeat or empty shot).');
  return {speed:+(shot.speed/MPH).toFixed(2),vla:shot.vla,hla:shot.hla,
   spin:shot.spin,axis:shot.spinAxis};
 }
 const n=raw.split(/[\s,;]+/).filter(Boolean).map(Number);
 if(n.length!==5||n.some(v=>!Number.isFinite(v)))
  throw Error('Give five numbers — ball speed, launch, direction, spin, axis — or paste Open Connect JSON.');
 return {speed:n[0],vla:n[1],hla:n[2],spin:n[3],axis:n[4]};
}
function labStrike(over={}){
 if(!rangeMode)throw Error('Open the driving range first.');
 const typed=typeof over==='string'?labParse(over)
  :(Object.keys(over).length?over:labParse(labShotText));
 // The club numbers ride along beside the five, unvalidated and per-strike.
 // They are exactly that on a real shot -- a readout and nothing else -- and the
 // lab is how they get tested without a device on the mat. Kept OUT of `five`,
 // which is the remembered launch: a club speed typed once should not silently
 // attach itself to every later shot, and it has no place in the shot line.
 const extra=typed&&typeof typed.extra==='object'&&typed.extra?typed.extra:null;
 const five={...labLaunch,...typed};delete five.extra;
 for(const [k,lo,hi,unit] of [['speed',10,220,'mph'],['vla',0,60,'°'],['hla',-20,20,'°'],
  ['spin',0,15000,'rpm'],['axis',-45,45,'°']])
  if(!Number.isFinite(five[k])||five[k]<lo||five[k]>hi)
   throw Error(`${k} must be between ${lo} and ${hi} ${unit}.`);
 labLaunch=five;
 labShotText=labShotLine(five);
 labState={label:`manual · ${five.speed} mph, ${five.vla}° launch, ${five.hla}° direction, `
  +`${five.spin} rpm, axis ${five.axis}° · ${firmnessName(settings.turf.greenFirmness)} greens, Stimp ${settings.turf.stimp}`,
  approach:null,manual:true,speed:five.speed*MPH,result:null};
 syncLabTool();
 if(!takeShot({speed:five.speed*MPH,vla:five.vla,hla:five.hla,spin:five.spin,spinAxis:five.axis,...(extra?{extra}:{})}))
  throw Error('The shot was refused; a ball may still be in the air.');
 return {...five};
}
// Green firmness in the lab is continuous: the three names are what a player
// picks, and this is the ground between them (-1 soft, 0 medium, +1 firm).
function labFirmness(value){
 settings.turf=turfConfig({...settings.turf,greenFirmness:typeof value==='number'?value:firmnessName(value)});
 syncLabTool();updateAim();
 return {firmness:firmnessValue(settings.turf.greenFirmness),reads:firmnessName(settings.turf.greenFirmness)};
}
// Green speed belongs in the lab, and until now it was only reachable by
// closing the lab and opening the turf panel. It is the single biggest thing
// acting on a putt -- firmness decides what a ball does when it lands, Stimp
// decides what it does once it is rolling, and the lab wants both to hand.
function labStimp(value){
 settings.turf=turfConfig({...settings.turf,stimp:value});
 syncLabTool();updateAim();
 return {stimp:settings.turf.stimp};
}
// The named speeds a green is actually described by. The Stimpmeter reads in
// feet and those numbers mean little on their own; 13 is a major championship
// Sunday and 8 is a municipal course in summer.
const STIMP_PRESETS=[['Slow',8],['Medium',10],['Quick',12],['Tournament',13.5]];
// Lab tools is redrawn IN PLACE rather than re-rendered. A re-render would
// replace the shot-data textarea mid-keystroke and drop the caret -- the same
// trap the old floating lab bar had -- and the panel may simply not be open.
const firmnessRead=firm=>`${FIRMNESS_LABELS[firmnessName(firm)]}${Math.abs(FIRMNESS[firmnessName(firm)]-firm)<1e-9?'':` · ${firm>0?'+':''}${firm.toFixed(2)}`}`;
function syncLabTool(){
 if(!$('labFirmness'))return;
 const firm=firmnessValue(settings.turf?.greenFirmness),stimp=settings.turf?.stimp??10;
 $('labFirmness').value=firm;$('labFirmnessRead').textContent=firmnessRead(firm);
 $('labStimp').value=stimp;$('labStimpRead').textContent=`Stimp ${stimp.toFixed(1)}`;
 for(const b of document.querySelectorAll('[data-firm]'))b.classList.toggle('on',Math.abs(FIRMNESS[b.dataset.firm]-firm)<1e-9);
 for(const b of document.querySelectorAll('[data-stimp]'))b.classList.toggle('on',Math.abs(Number(b.dataset.stimp)-stimp)<1e-9);
}
// `air`: the run's wind and weather (stroke-wind.js `roundAir`); none, Light
// and Settled (Sudden death, a replay).
function startEndless(group,replaySeed,air=roundAir('endless')){
 return new Promise(resolve=>{
  const go=()=>buildEndless(group,replaySeed,air).then(resolve);
  if(appMode==='studio')return guardStudio(go);
  if(appMode==='play')return guardRound(go);
  go();
 });
}
// `replaySeed` starts a run that has been played before -- the profile's
// "Replay this course" -- since an endless run's holes all grow from its seed.
// `pinnedRun` (lab.pinRun, the smoke run's --endless-seed): the seed the next
// fresh run takes, once -- so a run that failed can be played again on the
// same holes through the same button.
let pinnedRun=null;
async function buildEndless(group,replaySeed,air=roundAir('endless')){
 if(!replaySeed&&pinnedRun){replaySeed=pinnedRun;pinnedRun=null;}
 // Straight off the main menu there is nothing to grow: the hole on screen is
 // already hole one, so the run adopts its seed and its world and starts. No
 // overlay either, because an overlay over work that is not happening is a lie.
 // The run's season is the player's pick (looks only), the same on every hole
 // (`endlessFor` carries it). The menu's hole is summer, so it is adopted only
 // for a summer run; another season grows hole one again in its own look.
 const season=roundSeason(air.season??seasonPick);
 const adopt=menuBackdrop&&backdropRun&&(!replaySeed||replaySeed===backdropRun.seed)&&season===roundSeason(backdropRun.settings.season);
 // (Not adopted for its season alone, the run still plays the hole on screen.)
 const seed=replaySeed||(menuBackdrop&&backdropRun?backdropRun.seed:freshRunSeed());
 const fresh=new Round({players:round.players,mode:'stroke',tee:round.tee,...group,putting:restorePutting(),endless:true,seed});
 const begin=()=>{
  // Not leaveBackdrop(): that clears the world key to force a rebuild, which is
  // exactly what we are here to avoid. Nor restoreClock(): the player's clock is
  // the one the menu put aside, and on a device that never set one its hour is
  // null -- which, with no rebuild to replace it, played the round at midnight.
  // The adopted hole keeps the hour it was shown at instead (roundHour).
  // The menu's camera is let go either way (leaveMenuCamera: it left
  // `orbiting` set and so the menu's tree rules on for the whole run).
  if(adopt){const shown=view.daylight.hour;leaveMenuCamera();menuBackdrop=false;claimClock();lightsOffForRound();clockForRound(shown);}
  else{leaveBackdrop();lightsOffForRound();clockForRound();}
  pendingRound=null;staleGenerator=false;
  challenge=null;round=fresh;settings=adopt?{...backdropRun.settings,...playScope(settings)}:endlessFor(seed,0,settings);
  // One wind for the whole run, minted from the run's round (PLACED: a run is
  // one round); every later hole carries it (`endlessFor`'s play scope).
  mintWind(settings,fresh,air.wind);setRoundWeather(settings,air.weather);settings.season=season;
  closePanel();
 };
 // Adopting the showcase hole there is nothing to grow, so it stays synchronous
 // and enters play immediately -- an overlay over work that is not happening is
 // a lie, and a progress bar over it would be a more elaborate one.
 if(adopt){begin();loadCourse();setMode('play');}
 else await whileGenerating('Growing the first hole…',async report=>{
  begin();await prepareWorld(report);loadCourse();setMode('play');
 });
 if(round===fresh)showForecast();
}
// The player's own air for an ordinary round: the Rules step's two choices.
function playerAir(kind='course',o={}){return roundAir(kind,{level:windPick,weather:kind==='weekly'?weekWeather:weatherPick,...o});}
// The round's weather choice written into its settings: a play key, absent
// when Settled (every save from before is Settled by having none).
function setRoundWeather(s,weather){const w=weatherChoice(weather);if(w==='steady')delete s.weather;else s.weather=w;return s;}
async function buildRoundOn(courseSettings,group,name,wind={},weather='steady',season=seasonPick){
 const next={...settings,...courseSettings};
 // A built course's file, or none: never one carried over from the last round.
 next.built=courseSettings.built??null;
 // Not a generation setting: it is filtered out by `courseSettings()` before
 // anything is saved, and it is not in the world key, so naming a course can
 // never move a metre of its ground.
 next.courseName=String(name||'').trim()||suggestCourseName(next);
 // The round's season, fixed now (seasons.js): the one handed in (the
 // player's pick unless the caller names one), never the last round's nor one
 // an old course or code carried, so a saved round resumes as it looked.
 next.season=roundSeason(season,{tropical:!!LANDSCAPES[currentKey(next.biome)]?.tropical});
 // A seat for an online guest only when that guest is in the room open now
 // (a remembered group, Play again, carries the last room's).
 group={...group,players:(group.players||[]).map(p=>p?.online&&!onlineGuestIn(p.online)?(({online:_,...q})=>q)(p):p)};
 // Build the Round first: an invalid group must fail before the overlay appears.
 // A built course has no par 3 tees (short-tees.js `shortTeesAllowed`): it plays its full course.
 const fresh=new Round({...group,holes:next.holes,putting:restorePutting(),shortTees:!!group.shortTees&&shortTeesAllowed({built:!!next.built})});
 // The round's wind, minted now from its own id: never the last round's,
 // never the course's (*THE ROUND'S WIND*).
 mintWind(next,fresh,wind);
 // Its weather, fixed now too (never the last round's).
 setRoundWeather(next,weather);
 await whileGenerating('Building the course…',async report=>{
  leaveBackdrop();pendingRound=null;staleGenerator=false;
  lightsOffForRound();clockForRound();
  challenge=null;round=fresh;settings=next;closePanel();
  await prepareWorld(report);
  loadCourse();setMode('play');
 });
 // The forecast, once the round is made; never for a practice challenge
 // (`challengeStarting`: its `challenge` is set only after this).
 if(round===fresh&&!challengeStarting)showForecast();
 // THE HOST TEES OFF: every guest seated is sent the round whole, as a save
 // holds it, and builds the same course from it (onlineGuestStart).
 if(online?.role==='host'&&online.phase==='lobby'&&round===fresh&&round.players.some(p=>p.online))onlineHostStart();
}
// A single showcase hole, grown fresh each time the menu opens. It is never the
// player's course: generation settings, the saved round and the library are all
// untouched by it.
// The player's clock, kept aside while the menu shows its own, and put back the
// moment the menu is left for anything that rebuilds the world. The backdrop is a
// picture; it must not quietly rewrite a setting the player chose. ONLY BEFORE A
// REBUILD: the hour put back can be null (a device that never set the clock), and
// only building a world swaps that for the biome's default -- anywhere else it
// reads as midnight. Endless adopting the menu's hole claims the clock instead.
function restoreClock(){
 view.borrowedClock=false;
 if(playerClock){Object.assign(view.daylight,playerClock);playerClock=null;}
 lightsOffForRound();
}
// EVERY ROUND STARTS WITH THE FLOODLIGHTS OFF (the owner, 30 September). They
// are a thing to switch on when it gets dark, not a setting a course inherits;
// and since the loading screen builds everything they need (GolfView.ready),
// switching them on mid-round costs nothing. The menu's showcase hole is not a
// round and lights itself by the hour it picks -- which is always daylight now
// (MENU_HOURS), so in practice never.
function lightsOffForRound(){
 view.daylight.floodlights=false;saveDaylight(view.daylight);view.setFloodlights(false);
 const box=$('timeFloods');if(box)box.checked=false;
}
// A COURSE BUILT TO PLAY STARTS AT MIDDAY (the owner, 30 September): what was
// just shaped or chosen is seen first in clear light, not in whatever dark the
// clock happens to be in. "Start at my local time" still wins -- it is a choice
// the player made explicitly. Endless adopting the menu's hole keeps the hour
// that hole was shown at (`shown`). The rule is `roundHour` in daylight.js.
function clockForRound(shown){
 const d=view.daylight;d.hour=roundHour(d.syncToLocal,localHour(),shown);saveDaylight(d);
}
// Touch the clock and you own it. The backdrop borrows the hour for its picture,
// but the moment the player sets one themselves the loan is off -- otherwise
// leaving the menu would silently undo the time they just chose.
function claimClock(){playerClock=null;view.borrowedClock=false;}
async function loadMenuBackdrop(report){
 stopTour();cancelAdvance();
 // The hole on the menu is hole one of a real endless run rather than a private
 // showpiece, so choosing Endless can play the hole you are already looking at
 // instead of discarding it and growing another. It is built under the key
 // loadCourse will ask for, which is what lets the world survive the handover.
 // (lab.menuBackdrop names the landscape, and the seed if it likes, through
 // the run seed's own landscape mark, as Endless's landscape pick does.)
 const seed=labBackdrop?landscapeSeed(labBackdrop.seed||freshRunSeed(),labBackdrop.biome):freshRunSeed();
 // A picture, not a round: Light, from a bearing of the run's seed (PLACED),
 // so its trees and flag move as a round's would.
 // Always summer (the owner, 5 December 2026), whatever the player picks.
 const backdrop={...endlessSettings(endlessHole(seed,0)),...roundWind({courseSeed:seed,roundId:'menu'}),season:'summer'};
 backdropRun={seed,settings:backdrop};
 // Its own hour, drawn from the seed so the hole and the light that falls on it
 // come out of the same shuffle. Always daylight since 30 September (MENU_HOURS).
 // Floodlights would follow the DARKNESS here rather
 // than the player's preference: a lit hole at midnight is one of the looks
 // worth showing, and a bank of poles over a midday fairway is not.
 restoreClock();
 playerClock={hour:view.daylight.hour,floodlights:view.daylight.floodlights};
 const [hour,dark]=showcaseHour(random(seed+':hour')());
 view.daylight.hour=hour;view.daylight.floodlights=dark;view.borrowedClock=true;
 menuBackdrop=true;world=await generateProgressively(backdrop,report);worldKey=worldKeyFor(backdrop);
 challenge=null;round=new Round();course=world.holes[0];round.placeTee(course.tees);
 // The menu's hole is a clear sky in its own wind, whatever the last round had.
 // `setWind(null)`: the backdrop flies its own course's wind (`roundWind`
 // above), never the last round's.
 view.rainAhead=false;view.setWind(null);
 // No putting rings on the showcase (a picture, not a round): loadCourse
 // sets the round's own when play starts, the adopted hole included.
 view.build(world,'cartoon',0);view.setPutting(null);view.weather={cover:0,wetness:0,rain:0};hideForecast();
 view.config.mode='free';view.wasFree=true;
 view.ball.visible=false;view.ballRing.visible=false;view.aimLine.visible=false;view.aimRing.visible=false;
 latest=null;lastShot=null;priorShot=null;
 // The pass's path, once per backdrop (passBackdrop builds it if missing).
 menuPass=newMenuPass(course,world);
}
// THE MENU'S PASS (piece 5, part 4; camera-tours.js makeMenuPass): it
// replaced a steady circle of the hole (orbitBackdrop). Its clock is the
// frame's capped dt, so a hidden tab pauses it with no jump; at the end it
// fades to the menu's dark (#menuFade, DOM only), holds, and starts again.
// It clears every crown by its own path, so it clears no trees: `orbiting`
// stays set only for what else it means in vegetation.js (a play view's
// cleared trees are not held, and the ground ring is not a play camera's).
// `hold` (0 to 1) and `circle` (degrees) are lab.menuPass's: a frozen point
// of the pass, or the old circle for the frame measurement.
function newMenuPass(h,w){return h?{path:makeMenuPass(h,w),course:h,t:0,hold:null,circle:null}:null;}
function setMenuFade(v){
 v=Math.round(Math.max(0,Math.min(1,v))*100)/100;if(v===menuFadeShown)return;menuFadeShown=v;
 const el=$('menuFade');if(!el)return;el.style.opacity=String(v);el.hidden=v<=0;
}
function passBackdrop(dt){
 const h=view.course;if(!h)return;
 if(!menuPass||menuPass.course!==h)menuPass=newMenuPass(h,view.world||world);
 const m=menuPass;view.orbiting=true;
 if(m.circle!==null){
  // The old circle at a fixed angle, its line clearing on (vegetation.js
  // `circleClears`): lab.menuPass({circle}), for the frame measurement only.
  const mid={x:h.center(h.length*.5),z:h.length*.5},c=h.toWorld(mid),ground=h.height(mid.x,mid.z);
  const angle=m.circle*Math.PI/180,radius=Math.max(150,h.length*.85);
  view.targetPos.set(c.x+Math.sin(angle)*radius,ground+Math.max(55,h.length*.3),c.z+Math.cos(angle)*radius);
  view.targetLook.set(c.x,ground+8,c.z);
  view.circleClears=true;setMenuFade(0);
 }else{
  view.circleClears=false;
  const p=m.path;
  if(m.hold===null)m.t=(m.t+Math.max(0,dt))%p.loop;else m.t=m.hold*p.duration;
  const pose=p.pose(m.t);
  setMenuFade(m.hold===null?p.fade(m.t):0);
  view.targetPos.copy(pose.eye);view.targetLook.copy(pose.look);
 }
 view.camera.position.copy(view.targetPos);view.look.copy(view.targetLook);
}
// THE MENU'S CAMERA LET GO, one place for every way out of the menu (Endless
// adopting the showcase hole too, which keeps the world and so does not
// leaveBackdrop): no tree flags, no path, no dark over the picture.
function leaveMenuCamera(){view.orbiting=false;view.circleClears=false;menuPass=null;setMenuFade(0);}
// Leaving the menu is the moment the real course gets built, so opening Fairway
// never grows a course nobody asked for.
function leaveBackdrop(){leaveMenuCamera();if(!menuBackdrop)return;menuBackdrop=false;worldKey='';restoreClock();}
// THE WORDMARK STAYS WHEN A SHEET OPENS OVER THE MENU. Opening Saved courses or
// Play from the main menu hid the menu outright, wordmark included, so a sheet
// floated over a landscape with nothing on screen saying whose app this is --
// and the topbar, which carries the brand everywhere else, is display:none in
// menu mode.
//
// The menu stays and loses only its deck: the tiles are exactly what the sheet
// replaced, so leaving them showing behind it would offer two ways to the same
// places. It has to be LOWERED as well as kept, because `.main-menu` is fixed at
// z-index 80 -- above the drawer's 21 -- and would otherwise cover the panel it
// just opened. Inert and aria-hidden in that state, since the sheet is the
// dialog now and two modals at once is no dialog at all.
const syncMenuOverlay=()=>{
 const menu=$('mainMenu'),inMenu=appMode==='menu',behind=inMenu&&!!panel;
 menu.hidden=!inMenu;
 menu.classList.toggle('menu-behind',behind);
 menu.setAttribute('aria-hidden',String(behind));
 if(behind)menu.removeAttribute('aria-modal');else menu.setAttribute('aria-modal','true');
};
// PACING THE WORK AGAINST THE FRAME CLOCK.
//
// Generation still runs on the main thread -- it hands back closures, so it
// cannot go to a worker -- but it no longer runs in one unbroken block. The
// stepped generator yields by row band; this drains it, and whenever a budget's
// worth of work has gone by it reports progress and waits for a frame. So the
// browser paints, the spinner turns and the bar moves.
//
// BUDGET is how much work runs between frames, and pacing is NOT FREE. Measured
// on an 18-hole feature-heavy course, where the blocking work itself is ~7.0 s
// however it is sliced:
//
//   budget    wall @60Hz    overhead    longest block
//     8 ms      10.83 s       +55%          8 ms
//    12 ms       9.32 s       +33%         12 ms
//    24 ms       8.65 s       +24%         24 ms
//    50 ms       8.63 s       +24%         50 ms
//
// Each pause costs most of a frame whatever it cost to earn, so halving the
// budget nearly doubles the overhead. 24 ms is the knee: past it the total stops
// improving, and below it the price climbs fast.
//
// The usual argument for a small budget is input latency, and it does not apply
// here -- a full-screen overlay is up, so there is nothing behind it to click.
// What the budget actually buys is the animation, and 24 ms still hands back a
// frame about every 33 ms, which is plenty for a spinner and a bar.
const BUDGET=24;
// A frame, or a timeout if frames are not coming: a background tab never fires
// requestAnimationFrame, and waiting on one alone leaves the app hung on boot.
const nextFrame=()=>new Promise(r=>{let settled=false;const go=()=>{if(!settled){settled=true;r();}};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,150);});
// How many workers built the last grid's heights (0: this thread did), how long
// the main thread waited on them per round, and the whole generation, for lab.ground.
let lastGridWorkers=0,lastGridWait=[],lastGenerationMs=0;
async function generateProgressively(next,onProgress){
 // A BUILT course: no generator, its world from its file (built-world.js).
 if(next.built){
  onProgress?.(.2);
  const doc=await builtStore.load(next.built);
  if(!doc)throw Error('This built course is no longer on this device. Open its .fairway file again.');
  builtStore.forget(next.built);
  // Its field baked on other cores first (bake-pool.js; the frame-rate goal):
  // seconds of a large course's load, on one core, before.
  const {ex,ez}=builtExtent(doc),field=await bakeBuiltFieldPooled(doc,ex,ez);
  onProgress?.(.5);
  return worldFromDoc(doc,next,{field});
 }
 // The ground grid's heights on other cores (gen-pool.js). Not for one hole --
 // the range, an endless hole -- where starting the workers costs more than
 // the grid they would share.
 const pool=next.holes>1&&!next.range?makeGridPool(next):null;
 lastGridWorkers=pool?.count??0;lastGridWait=[];const began=performance.now();
 try{
 const it=generateWorldSteps(next,{gridPool:pool});
 let step=it.next(),mark=performance.now();
 while(!step.done){
  // Waiting on the workers: the page stays live while they compute.
  if(step.value?.await){
   onProgress?.(step.value);
   const waited=performance.now();
   const got=await step.value.await.catch(()=>null);
   lastGridWait.push(Math.round(performance.now()-waited));
   if(!got)lastGridWorkers=0;
   mark=performance.now();step=it.next(got);continue;
  }
  // A HIDDEN TAB IS NOT PACED AT ALL, and that is not an optimisation.
  //
  // Pausing exists to let the browser paint and to keep the controls alive.
  // A background tab paints nothing and nobody is touching it, so both reasons
  // are gone -- and the cost of pausing anyway is severe: no frames come, so
  // every pause falls through to its timeout, and a course that takes eight
  // seconds would take minutes. Timers are clamped in background tabs too, so
  // there is no short sleep to fall back on either. Run it straight through and
  // resume pacing if the tab comes back.
  if(!document.hidden&&performance.now()-mark>=BUDGET){
   onProgress?.(step.value);
   await nextFrame();
   mark=performance.now();
  }
  step=it.next();
 }
 // The ownership atlas the workers started when the grid was done; the world
 // carries it to the ground material (ground.js), which fills it itself if not.
 const atlas=await pool?.atlas?.();
 if(atlas&&step.value)step.value.ownerAtlas=atlas;
 return step.value;
 }finally{pool?.dispose();lastGenerationMs=Math.round(performance.now()-began);}
}
// The overlay. `work` may be async and is handed a reporter; whatever it reports
// goes on screen. A caller that does no stepped generation never reports any and
// gets the message on its own, exactly as before.
async function whileGenerating(label,work,quiet=false){
 const box=$('generating');
 // A tip for the wait (tips.js; the splash shows them too).
 if(!quiet){$('generatingLabel').textContent=label;setProgress(null);$('generatingTip').textContent=`Tip: ${TIPS[Math.floor(Math.random()*TIPS.length)].text}`;box.hidden=false;}
 // Whatever is on screen is about to be replaced: it must not spend the wait
 // re-photographing its ponds for a clock that only changed because the round
 // is starting (GolfView.updateDaylight).
 if(view)view.retiring=true;
 // The frame wait still matters even when quiet: it is what lets whatever IS on
 // screen paint before the first block of work.
 await nextFrame();
 try{
  // Behind the start splash (quiet), the same report moves its bar (round 14).
  const result=await work(report=>{if(!quiet)setProgress(report&&{...report,done:report.done*GROWING_SHARE});else if(report)globalThis.__splashStep?.('Growing the first hole',.3+.55*report.done);});
  // The graphics card's share of the wait, behind the overlay rather than as a
  // frozen first frame after it (GolfView.ready).
  //
  // IT IS MOST OF THE WAIT, AND IT USED TO SIT STILL. Generation reported its
  // steps and filled the bar; then "Preparing the graphics" showed a FULL bar for
  // the rest -- measured 7 October at 6.8 s of an 11.4 s 18-hole build, compiling
  // shaders, with nothing on screen moving but the spinner. A full bar that does
  // not finish reads as stuck. Generation now fills the first part of the bar
  // and the graphics the rest; shader compilation is one wait with no steps to
  // report, so the bar creeps through its share on a curve that slows as it goes,
  // paced by how long the last compile took, and never reaches the end before
  // the work does. The page really is working throughout: the compile runs off
  // the main thread (compileAsync) and frames keep coming.
  const creep=quiet?null:creepProgress('Preparing the graphics',GROWING_SHARE);
  const g0=performance.now();
  try{await view?.ready?.();}
  finally{creep?.stop();graphicsMs=Math.max(500,performance.now()-g0);}
  if(!quiet)setProgress({label:'Preparing the graphics',done:1});
  // The first frames of what was built, still under the overlay: their one-off
  // costs land behind it rather than on the first thing the player sees (the
  // same reason the splash waits, at startup). A few frames normally; never
  // more than a second.
  if(!quiet)await smoothFrames(1000);
  return result;
 }
 finally{if(view)view.retiring=false;if(!quiet){box.hidden=true;setProgress(null);}}
}
// How much of the bar generation fills; the graphics get the rest. Measured on
// an 18-hole build, generation is about a third of the wait and the graphics
// about two thirds; half and half gives generation's steps room to be seen.
const GROWING_SHARE=.5;
// How long the last graphics stage took, which paces the next one's creep. The
// menu's own quiet build at startup sets it before any bar is shown.
let graphicsMs=5000;
// A bar that keeps moving through a wait that cannot report its own progress:
// from `from` toward 97% of the rest, two thirds of the way there after the last
// graphics stage's duration, and slowing all the time.
function creepProgress(label,from){
 const t0=performance.now(),tau=graphicsMs/1.1;
 const step=()=>setProgress({label,done:from+(.97-from)*(1-Math.exp(-(performance.now()-t0)/tau))});
 step();const id=setInterval(step,120);
 return {stop:()=>clearInterval(id)};
}
// The bar and the phase name. Null puts it back to indeterminate, for the
// stretch before the first step lands and for work that never reports.
function setProgress(report){
 const bar=$('generatingBar');
 if(!bar)return;
 bar.parentElement.hidden=!report;
 $('generatingPhase').textContent=report?report.label:'';
 if(report)bar.style.width=(report.done*100).toFixed(1)+'%';
}
// The splash goes when there is something worth looking at, and it is taken out
// of the DOM afterwards rather than left transparent over the whole app -- an
// invisible full-screen element that still takes clicks is a bug waiting.
// Called from the fatal path too: a black screen hiding the one message that
// explains the black screen is the worst version of this.
// Resolves after three frames in a row under 40 ms, or after `limit` ms.
function smoothFrames(limit=2000){
 return new Promise(done=>{
  const start=performance.now();let last=start,run=0;
  const f=t=>{run=t-last<40?run+1:0;last=t;if(run>=3||t-start>limit)done();else requestAnimationFrame(f);};
  requestAnimationFrame(f);
 });
}
function dismissSplash(){
 const el=$('splash');if(!el||el.classList.contains('ready'))return;
 el.classList.add('ready');
 setTimeout(()=>el.remove(),600);
}
// Counts are upper targets, and steep ground can leave no room at all. Say so
// rather than handing back a course quietly missing what was asked for.
function shortfall(){
 const want=world?.streams?.requested||0,got=world?.streams?.streams.length||0;
 if(got>=want)return '';
 return got?`Landscape rebuilt. Only ${got} of ${want} channels found room on this ground.`:`Landscape rebuilt. This ground was too steep for the channels you asked for.`;
}
function setMode(mode){
 if(mode!=='studio'){$('studioPause')?.remove();$('world')?.classList.remove('studio-paused');}
 const was=appMode;
 appMode=mode;$('world').dataset.mode=mode;if(view)view.liftForPhone=mode==='play';if(mode!=='play')$('app').classList.remove('rh-paused');applyHudPalette();
 // NO AIM LINE IN THE STUDIO. Nobody is about to hit, and a white line running
 // off the first tee read as part of the course being shaped. Building a world
 // makes a fresh, visible line, so the studio hides it every time it enters;
 // a round started from the studio on the same world gets it back here, because
 // nothing else in play turns it on before the first shot.
 if(mode==='studio'&&view){view.aimLine.visible=false;view.aimRing.visible=false;}
 else if(was==='studio'&&mode==='play'&&view){view.aimLine.visible=true;view.aimRing.visible=armed||$('club').value!=='putter';}
 // Stamped on the shell too, so the menu can take the whole screen. Leaving the
 // top bar showing faintly through a lighter scrim put nav items on screen that
 // the menu does not accept clicks for.
 document.getElementById('app').dataset.mode=mode;
 syncMenuOverlay();$('studioBar').hidden=mode!=='studio';
 // The studio leaves the camera flying. setUpTurn only ever swaps player and
 // putt, so without this a round entered from the studio starts in free flight
 // and every shot is refused with no visible reason.
 if(mode==='play'){
  if(view.config.mode==='free')view.config.mode=playCameraMode('player',course,round.position);
  // FLY IN RATHER THAN CUT. Every way into play leaves the camera somewhere
  // else -- passing over the menu's showcase hole, up in the studio's free flight,
  // out at a finished green -- and all of them used to arrive as a hard cut.
  // One call here covers the lot: endless, a new round, Continue, the range,
  // an imported round and the way back from the studio. A hole nobody has
  // played yet arrives instead -- see freshHole.
  arriveAtHole();
 }
 if(mode!=='play'){cancelAdvance();endIntro('mode',false);}
 syncNav();updateStudioState();updateHUD();updateExplorer();
}
const XP_NEW_TEXT='From now on every round earns XP toward levels, badges and rewards. Your stats and history are kept; levels start at 1 for everyone.';
function openMenu(){
 if(flight||dropState)return;
 stopTour();closePanel();
 // Continue is offered whenever a real course is loaded, or a saved round is
 // still waiting behind the backdrop.
 $('menuContinue').hidden=appMode==='studio'||(menuBackdrop&&!pendingRound);
 updateMenuProfile();
 // MENU NOTE RETIRED (UI/UX pass, 21 October 2026): "No saved courses yet" was
 // written only when the menu was built, so it outlived the courses being saved;
 // and Play opens on the course of the week now, so there is nothing to explain.
 $('menuNote').textContent='';
 // One lit row: Play is the main button only when there is no round to continue.
 $('menuPlay').classList.toggle('primary',$('menuContinue').hidden);
 // PLAY AGAIN (the 1.0 polish, last-play.js): the last setup Play started, in
 // one press, when there is one.
 const last=lastPlay(localStorage,{hasCourse:id=>!!findCourse(id)});
 $('menuAgain').hidden=!last;
 if(last)$('menuAgainNote').textContent=againLine(last,{name:last.kind==='saved'?findCourse(last.courseId)?.name:last.kind==='weekly'?suggestCourseName(weeklySettings()):''});
 // XP IS NEW (Phase 4): the main golfer is told once, here; everyone else on
 // their own My profile page.
 {const m=mainProfile(profiles);if(m?.xpNew){delete m.xpNew;storeProfiles(profiles);toast('New: XP and levels. '+XP_NEW_TEXT);}}
 setMode('menu');icon();$('menuContinue').hidden?$('menuPlay').focus():$('menuContinue').focus();
}
async function continueRound(){
 if(menuBackdrop)await whileGenerating('Rebuilding the course…',async report=>{
  leaveBackdrop();
  if(pendingRound){challenge=null;round=pendingRound;pendingRound=null;if(round.endless)settings=endlessFor(round.seed,round.hole,settings);}
  else{challenge=null;round=new Round({players:round.players,mode:round.mode,holes:settings.holes===18?18:9,tee:round.tee,putting:round.putting,shortTees:!!round.shortTees});mintWind(settings,round,{wind:windOf(settings).wind});}
  await prepareWorld(report);
  loadCourse();
 });
 setMode('play');closePanel();
 if(staleGenerator){staleGenerator=false;showVersionNotice();}
}
// THE STUDIO'S PAUSE (round 13, frame c-pause): Esc while flying. Every mode
// has one. Rows press the studio's own buttons, so they do what those do.
function toggleStudioPause(show){
 let w=$('studioPause');
 const on=show??(!w||w.hidden);
 if(w)w.remove();
 if(!on||appMode!=='studio'){$('world').classList.remove('studio-paused');return;}
 const n=studioDirty?studioChanges().length:0;
 w=makeWindow({id:'studioPause',title:'Paused',line:`Course studio · ${settings.seed}`,rows:[
  {id:'back',label:'Back to the view',key:'Esc',hot:true,act:()=>toggleStudioPause(false)},
  {id:'settings',label:'Studio settings',sub:n?`${n} change${n===1?'':'s'}`:'',act:()=>{toggleStudioPause(false);$('studioSettings').click();}},
  {id:'regenerate',label:'Regenerate',act:()=>{toggleStudioPause(false);$('studioRegenerate').click();}},
  {id:'save',label:'Save course',act:()=>{toggleStudioPause(false);$('studioSave').click();}},
  {id:'graphics',label:'Graphics & sound',act:()=>{toggleStudioPause(false);openPanel('graphics');}},
  {id:'leave',label:'Leave studio',act:()=>{toggleStudioPause(false);$('studioExit').click();}},
 ]});
 $('world').append(w);$('world').classList.add('studio-paused');
 requestAnimationFrame(()=>w.querySelector('button')?.focus());
}
function updateStudioState(){
 if(appMode!=='studio')return;
 const el=$('studioState');el.classList.toggle('dirty',studioDirty);
 studioHud($('world'));
 paintStudioHud({facts:{biome:BIOMES[settings.biome]?.name||settings.biome,holes:settings.holes},changes:studioDirty?studioChanges():[],regenerate:()=>$('studioRegenerate').click()});
 el.textContent=studioDirty?'Settings changed — regenerate to see them.':panel?'Close the settings panel to fly around with W A S D.':'Fly around with W A S D. Drag to look.';
}
// A studio landscape lives only in memory until it is saved, so anything that
// walks away from it asks first. "Saved" means some course in the library was
// generated from exactly these settings -- that covers a course loaded from the
// library and left alone, not just one saved a moment ago.
function studioSaved(){
 const current=JSON.stringify(courseSettings(settings));
 return listCourses().some(c=>JSON.stringify(courseSettings(c.settings))===current);
}
// WHAT "SAVE THIS COURSE" WOULD ACTUALLY SAVE, or why there is nothing to save.
//
// `settings` is a module-level variable that outlives the thing it described. At
// the main menu it is whatever was last loaded, so the Saved courses panel --
// now a first-class menu section -- offered to save a course nobody was playing:
// on a fresh launch that was `DEFAULT_COURSE` under a biome's name, a course the
// player had never seen, and after an endless run it was a one-hole world that
// `validateSettings` rejects, so the section's primary button failed outright
// with "Holes is not a recognised option." A button has to know whether the
// thing it names exists.
// THE NAME OF THE COURSE BEING PLAYED, answered once so the card, the save
// button and the course code cannot disagree about what this place is called.
//
// A course started from the library brings its own name and it is kept on
// `settings.courseName`; it is not a generation setting, never reaches
// `courseSettings()` and is not in the world key, so it cannot move any ground.
// Anything generated rather than chosen -- a surprise course, a landscape still
// being shaped -- falls back to the SUGGESTION for its seed, which is the same
// name the box would have offered, so a course is called the same thing before
// and after somebody saves it.
//
// An endless run is named from the RUN's seed rather than from the settings,
// because the settings are rebuilt for every hole: named from those, the course
// would rename itself on each tee.
function playingCourseName(){
 if(rangeMode)return 'Driving range';
 if(round.endless)return suggestCourseName({seed:round.seed,biome:settings.biome});
 return settings.courseName||suggestCourseName(settings);
}
// EVERYTHING A BUG REPORT NEEDS AND A PERSON CANNOT BE EXPECTED TO KNOW.
//
// The course code already carries the recipe for the ground -- schema,
// generator, name, and the settings that differ from the defaults -- so this
// adds it rather than repeating it, and adds the things it cannot carry: which
// BUILD is running, what the machine is, which GPU actually got the work, and
// whether anything threw.
//
// Every read is defensive. This is collected at the moment somebody is already
// having a problem, and a diagnostic that throws while being assembled is the
// one thing worse than no diagnostic.
function collectDiagnostic(){
 // The context, not a new one: asking the canvas for a fresh context would
 // return null anyway, since three already holds it.
 let gl=null;
 try{gl=view?.renderer?.getContext?.()??null;}catch{}
 // Only a real course has a code. An endless run is one hole at a time and the
 // range is not a course at all -- savableCourse says so in a sentence, and it
 // is the same refusal the seed button uses.
 let courseCode=null;
 if(appMode==='play'&&!savableCourse().why){
  try{courseCode=exportCourse({name:playingCourseName(),settings,generator:generatorFor(settings)});}catch{}
 }
 return diagnosticReport({
  build:{label:buildLabel()},
  app:{
   generator:generatorFor(settings),schema:SCHEMA_VERSION,
   mode:rangeMode?'driving range':round.endless?'endless':appMode,
   course:appMode==='menu'?null:playingCourseName(),
   hole:(appMode==='play'&&!rangeMode)?`${round.hole+1} of ${round.holes}`:null,
   biome:settings.biome,
   tier:graphics.quality,
   frameCap:graphics.frameCap,
   groundBake:view?.groundBake?(view.groundBake.on?'on':'off'):null,
   autoResolution:graphics.autoResolution,
   resolution:Math.round((view?.resolutionScale??1)*100),
  },
  device:deviceFacts(),
  webgl:webglFacts(gl),
  frames:diagnosticFrames.read(),
  errors:diagnosticErrors.read(),
  courseCode,
  takenAt:new Date().toISOString(),
  bench:lastBench,
  watch:lastWatch,
 });
}
// MEASURE THIS DEVICE (device-bench.js; branch phone-performance): the game
// times itself on the hole being played and adds what each part of a frame
// costs to the diagnostic. `benchProbe` is set only while it runs: the frame
// loop then times its own draw (benchFrame) instead of drawing as usual.
let benchProbe=null,lastBench=null;
const benchPixel=new Uint8Array(4);
// One frame, timed: the frame's gap, and -- when `sync` -- the draw plus a
// one-pixel read back, which waits for the graphics chip to finish, so the
// time is the frame's whole work (Safari has no timer for the chip alone).
// The work is split where the game's own code hands over: `script` is up to
// the last draw call returning, the rest is waiting for the chip.
// Draws and triangles are counted over every pass of every frame shown
// (benchMeasure holds three's counter open across them).
function benchFrame(now,dt){
 const p=benchProbe,r=view.renderer;
 const t0=performance.now();
 view.render(dt);
 if(p.sync){const t1=performance.now(),gl=r.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,benchPixel);p.work.push(performance.now()-t0);p.script.push(t1-t0);}
 // A gap over a second is the page put away, not a slow frame (as frameMeter).
 else if(p.last!=null){const g=now-p.last;if(g<=1000)p.gaps.push(g);else p.notes.add('the page was put away during the run');}
 p.last=now;
 if(flight)p.notes.add('a shot was in the air during the run');
 if(p.count)p.counted++;
 const w=p.wait;
 if(w&&(--w.n<=0||--w.min<=0&&now>=w.until)){p.wait=null;w.done();}
}
// N FRAMES OR THEIR TIME AT 60, WHICHEVER COMES FIRST (at least three): a
// tour counted in frames alone ran about four minutes at 14 frames a second,
// past a phone's auto-lock. Counted this way it is about a minute at any rate.
const benchFrames=n=>new Promise(done=>{if(!benchProbe||n<=0)return done();benchProbe.wait={n,min:3,until:performance.now()+n*1000/60,done};});
// A reading: frames as shown (no read back: it would slow them), then the
// same number timed with it. PLACED: 45 of each, or three quarters of a second.
const BENCH_READ=45;
async function benchMeasure(){
 const p=benchProbe,info=view.renderer.info,keep=info.autoReset;
 // A frame's average over the frames shown: the Phone tier redraws its
 // shadow map every fourth frame, so one frame's count jumped with it.
 info.autoReset=false;info.reset();
 p.sync=false;p.gaps=[];p.last=null;p.count=true;p.counted=0;
 try{await benchFrames(BENCH_READ);}
 finally{
  const n=Math.max(1,p.counted);
  p.counts={draws:Math.round(info.render.calls/n),triangles:Math.round(info.render.triangles/n)};
  p.count=false;info.autoReset=keep;info.reset();
 }
 p.sync=true;p.work=[];p.script=[];
 await benchFrames(BENCH_READ);
 p.sync=false;
 // The size actually drawn, which is what proves the half-the-pixels reading.
 const c=view.renderer.domElement;
 // `at`: seconds into the run, so a slowdown can be told by time (the phone
 // warming) or by place (the second iPhone run: 21 ms at the tee at the start,
 // 69 at the same tee at the end).
 return {...readingOf(p.gaps,p.work,p.counts,p.script),canvas:[c.width,c.height],heavy:heaviestHeld(),at:Math.round((performance.now()-p.started)/1000),state:benchState()};
}
// What the ground's and the trees' shading reads that can change during a
// round: the hour (to a tenth), the sun's height, the floodlights, the view.
function benchState(){
 const d=view.daylight,s=view.solar;
 return `hour ${d?.hour!=null?d.hour.toFixed(1):'-'}, sun ${s?Math.round(s.elevation):'-'} deg, ${view.floodlit?'floodlit':'no floodlights'}, view ${view.config.mode}`;
}
// THE HEAVIEST THINGS HELD IN VIEW NOW, by triangles: everything drawn (an
// invisible parent hides its children), the same thing's pieces added
// together -- a model's part, the ground's squares by detail. `held`: the
// instances held, or the meshes. A mesh outside the view is still counted
// here, though three will not draw it; the cull's own meshes hold only what
// is in view.
function heaviestHeld(n=8){
 const by=new Map();
 view.group?.traverseVisible(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,per=(g.index?g.index.count:g.attributes.position?.count??0)/3,held=o.isInstancedMesh?o.count:1;
  if(!held)return;
  // An unnamed mesh by the nearest named thing it belongs to ('Living rough').
  let up=o.parent;while(up&&!up.name&&up!==view.group)up=up.parent;
  const name=o.userData.model?`${o.userData.model} ${o.userData.role}`:(o.name||(up&&up!==view.group&&up.name)||o.material?.type||'mesh');
  const e=by.get(name)??{name,triangles:0,held:0};
  e.triangles+=per*held;e.held+=held;by.set(name,e);
 });
 return [...by.values()].sort((a,b)=>b.triangles-a.triangles).slice(0,n);
}
// Each part of the scene switched off, and back on by what this returns.
function benchHide(part){
 if(part==='shadows'){const s=view.renderer.shadowMap,was=s.autoUpdate;s.autoUpdate=false;s.needsUpdate=false;return()=>{s.autoUpdate=was;s.needsUpdate=true;};}
 if(part==='pixels'){const was=view.resolutionScale??1;view.setResolutionScale(was*Math.SQRT1_2);return()=>view.setResolutionScale(was);}
 if(part==='bare'){const a=benchHide('planting'),b=benchHide('ground');return()=>{b();a();};}
 const planting=o=>o.isInstancedMesh&&(o.userData.cullTotal!==undefined||['shadow twin','far trees','fading trees'].includes(o.name));
 // Nothing drawn: every top-level thing in the scene hidden, so the frame is
 // the clear and the read back (device-bench.js BENCH_HOLD).
 if(part==='empty'){const off=view.scene.children.filter(o=>o.visible);for(const o of off)o.visible=false;return()=>{for(const o of off)o.visible=true;};}
 // (The seventh run's what-ifs -- the ground reading no shadow, its cues off,
 // its cover and detail textures as one texel -- each a uniform written, read
 // +1%, -3% and 0% and are gone: device-bench.js.)
 // The painting's parts, each a define on the ground's program (ground.js):
 // three builds the new program on the next frame and keeps the old one, so
 // putting the define back costs nothing.
 const groundDefine=(name,on)=>{
  const m=view.terrain?.material;if(!m)return()=>{};
  const had=!!m.defines?.[name];if(had===on)return()=>{};
  const set=v=>{const d={...m.defines};if(v)d[name]=1;else delete d[name];m.defines=d;m.needsUpdate=true;};
  set(on);return()=>set(had);
 };
 // The Phone tier's painted ground off for the part, and back as it was.
 if(part==='groundUnbaked'){const was=view.groundBake?.on;if(!was)return()=>{};view.setGroundBake(false);return()=>view.setGroundBake(true);}
 if(part==='groundFull')return groundDefine('GROUND_HAZARD_REACH',false);
 // Low's own thinning for the part (instance-cull.js `tune.lowTrees`).
 if(part==='treesAsLow'){const c=view.cull;if(!c)return()=>{};const was=c.tune().lowTrees??null;if(!was)return()=>{};c.tune({lowTrees:null});return()=>c.tune({lowTrees:was});}
 if(part==='groundNoHazards')return groundDefine('GROUND_NO_HAZARDS',true);
 if(part==='groundNoMowing')return groundDefine('GROUND_NO_MOWING',true);
 if(part==='groundNoLayers')return groundDefine('GROUND_NO_LAYERS',true);
 // The what-ifs (device-bench.js), put back after. The plainest paint (renderer.js `plainPaint`): the shapes drawn as they
 // are, their shading gone. The shadow maps keep their own materials.
 if(part==='plainTrees'||part==='plainGround'){
  const swapped=[];
  const paint=o=>{const one=m=>view.plainPaint(!!o.geometry.attributes.color);swapped.push([o,o.material]);o.material=Array.isArray(o.material)?o.material.map(one):one();};
  if(part==='plainTrees')view.group.traverse(o=>{if(planting(o))paint(o);});
  else view.group.traverse(o=>{if(o.isMesh&&(o.name==='Continuous ground'||o.parent?.name==='Continuous ground'))paint(o);});
  return()=>{for(const [o,m] of swapped)o.material=m;};
 }
 const test={planting,ground:o=>o.name==='Continuous ground',farGround:o=>o.name==='Far ground',farTrees:o=>o.name==='Far trees'}[part];
 const off=[];
 if(test)view.group.traverse(o=>{if(o.visible&&test(o)){o.visible=false;off.push(o);}});
 return()=>{for(const o of off)o.visible=true;};
}
// The tour itself. Only in a round on a course or an endless hole, with no
// ball in the air; the round is left exactly as it was.
async function runDeviceBench(){
 if(benchProbe||watching)return null;
 // (An endless run's world is one hole, `worldHole`.)
 const at=world?.holes?worldHole(round.hole):-1;
 if(appMode!=='play'||rangeMode||flight||!world?.holes?.[at]){toast('Start a round first: the benchmark measures the hole you are on.');return null;}
 const mode=view.config.mode,started=performance.now(),h=world.holes[at];
 closePanel();
 // THE SCREEN KEPT ON for the two minutes it takes now (the hold): asked for
 // inside the tap, which Safari wants; a browser that refuses is told
 // nothing, and the player's own auto-lock decides as before.
 let lock=null;
 try{navigator.wakeLock?.request('screen').then(l=>{lock=l;},()=>{});}catch{}
 const unlock=()=>{try{lock?.release();}catch{}lock=null;};
 benchProbe={gaps:[],work:[],script:[],counts:{},sync:false,count:false,counted:0,last:null,wait:null,notes:new Set(),started};
 const notes=benchProbe.notes;
 // AT THE TIER'S OWN RESOLUTION: automatic resolution may have stepped it
 // down (the owner's first run read at 50%), which measured a quarter of the
 // tier's pixels. Put back as it was after.
 const scaleWas=view.resolutionScale??1;
 view.setResolutionScale(1);
 const note=(i,n)=>toast(`Measuring this device: ${i} of ${n}. Keep the screen on and leave it be.`);
 note(0,1);
 let rows=null;
 try{
  rows=await runBench({
   place:pose=>placePose(pose),
   frames:benchFrames,
   measure:benchMeasure,
   hide:benchHide,
   restore:()=>{benchProbe=null;view.setResolutionScale(scaleWas);cameraMode(mode==='free'?'player':mode);},
  },{hole:at,length:h.length??300,onStep:note});
 }catch(e){benchProbe=null;unlock();toast(`The benchmark stopped: ${e?.message??e}`);return null;}
 unlock();
 const c=view.renderer.domElement;
 // What it measured at: the tier's own ratio and the size of the first reading
 // (the resolution has been put back by now).
 lastBench={rows,tier:graphics.quality,ratio:Math.round(view.pixelCeiling()*100)/100,canvas:rows[0]?.canvas??[c.width,c.height],
  seconds:Math.round((performance.now()-started)/1000),course:`${playingCourseName()}, hole ${round.hole+1}`,notes:[...notes]};
 toast('Measured. Help → Report a problem → Copy diagnostic carries the figures.');
 return lastBench;
}
// WATCH THIS DEVICE (device-watch.js): play before the tap from the
// recorder, then the scripted watch with the phone's own probes. The round is
// left as it was: no shot is played, and the camera, the flyover, the frame
// cap and the screen lock are put back whatever happens.
let watching=false;
async function runDeviceWatch(){
 if(watching||benchProbe)return null;
 const at=world?.holes?worldHole(round.hole):-1;
 if(appMode!=='play'||rangeMode||flight||dropState||!world?.holes?.[at]){toast('Start a round first: the watch runs on the hole you are on.');return null;}
 const tap=Math.floor(performance.now()/1000),before=playRecorder.read(tap-BEFORE_SECONDS,tap);
 closePanel();
 let lock=null;
 try{navigator.wakeLock?.request('screen').then(l=>{lock=l;},()=>{});}catch{}
 const cap=graphics.frameCap,mode=view.config.mode,started=performance.now(),from=Math.floor(started/1000),notes=new Set();
 let hidden=null,reps=null,peak=null;
 const show=()=>{if(hidden){for(const o of hidden)o.visible=true;hidden=null;}};
 const wait=s=>new Promise(done=>setTimeout(done,s*1000));
 watching=true;
 const io={
  // THE FRAME CAP LIFTED, so every run is the same whatever the player set;
  // not saved, and put back below. A first probe builds the probes' programs.
  // A new object, never the saved one changed in place; not saved. Then
  // the probes' first frame (their programs built) and their sizing.
  start:async()=>{graphics={...graphics,frameCap:0};await new Promise(done=>{watchProbe=()=>{reps=view.calibrateProbes();done();};});},
  phase:async step=>{
   watchPhase=step.id;playRecorder.event(step.label);
   // The circle alone (`sweep:false`), as before piece 5, part 4, so this
   // step's 40 s readings stay comparable with the earlier ones.
   if(step.id==='flyover'){if(!tour)startTour({sweep:false});}
   else if(tour)stopTour();
   if(step.id==='above')placePose({hole:at,along:-150,height:250,look:'pin'});
  },
  seconds:s=>wait(s),
  // Its second by the clock, as the recorder's lines are (the script's own
  // count runs a little behind it: the probes and the rests take time).
  // The busiest frame of the watch so far keeps what was heaviest in view
  // (the flyover's last 20 s climbed to 4.7 M triangles on the iPhone).
  probe:()=>new Promise(done=>{watchProbe=r=>{const at=Math.round(performance.now()/1000)-from;if(lastFrameTris>(peak?.tris??0))peak={tris:lastFrameTris,at,phase:watchPhase,heavy:heaviestHeld(6)};done({...r,at});};}),
  // NOTHING DRAWN for n seconds (as Measure this device's "nothing drawn"):
  // the clear and the frame still happen, the scene does not.
  rest:async s=>{hidden=view.scene.children.filter(o=>o.visible);for(const o of hidden)o.visible=false;await wait(s);show();},
  // Every step its own guard, the buttons freed first: one failure here must
  // not leave the watch or the benchmark refusing to start until a reload.
  restore:async()=>{
   watching=false;watchProbe=null;watchPhase=null;
   for(const step of [show,()=>{if(tour)stopTour();},()=>{graphics={...graphics,frameCap:cap};},()=>cameraMode(mode==='free'?'player':mode),()=>lock?.release()])try{step();}catch(e){notes.add(`putting back: ${e?.message??e}`);}
  },
 };
 let result=null;
 try{result=await runWatch(io,{onStep:(i,n,s)=>toast(`Watching this device: ${i} of ${n}, ${s.label}. Keep the screen on and leave it be.`)});}
 catch(e){toast(`The watch stopped: ${e?.message??e}`);return null;}
 if(document.hidden)notes.add('the page was put away during the watch');
 const during=playRecorder.read(from,Infinity).map(l=>({...l,at:l.t-from}));
 if(during.some(l=>l.events.includes('page hidden')))notes.add('the page was put away during the watch');
 if(reps?.failed)notes.add(`probes could not be sized: ${reps.failed}`);
 lastWatch={seconds:result.seconds,cap,peak,reps:reps?.failed?null:reps,course:`${playingCourseName()}, hole ${round.hole+1}`,before,during,probes:result.probes,notes:[...notes]};
 toast('Watched. Help → Report a problem → Copy diagnostic carries it.');
 return lastWatch;
}
function savableCourse(){
 if(appMode==='studio')return {label:'Save this landscape'};
 if(appMode!=='play')return {why:'Play a course, or shape one in Course studio, and you can save it from here.'};
 if(rangeMode)return {why:'A practice ground is not a course. Its green moves and it has no holes to keep.'};
 // Endless grows a fresh one-hole world for every hole, so there is no course
 // underneath it to name -- and `holes: 1` is not a value a course can hold.
 if(round.endless)return {why:'An endless run grows a new hole each time, so there is no course to keep. Its holes cannot be saved.'};
 return {label:`Save “${escape(playingCourseName())}”`};
}

// One dialog, driven by whichever guard needs it. Three options as a square
// list: save and go, go anyway, or stay. With no `discardHint` it is the
// two-choice naming box the studio's Save course opens (owner, 20 October
// 2026): Save or Go back, the name typed first.
function askBeforeLeaving({title,body,nameLabel,defaultName,saveLabel='Save and leave',saveHint,discardHint,stayLabel='Stay here',stayHint='Carry on where you were',onSave,onDiscard,next}){
 const box=$('leaveNotice'),name=$('leaveName'),error=$('leaveError');
 // The picture step is the studio save's alone (askCourseName shows it).
 $('leavePic').hidden=true;
 $('leaveNoticeTitle').textContent=title;
 $('leaveNoticeBody').textContent=body;
 $('leaveNameLabel').textContent=nameLabel;
 $('leaveSave').querySelector('strong').textContent=saveLabel;
 $('leaveSaveHint').textContent=saveHint;
 $('leaveDiscard').hidden=discardHint==null;
 $('leaveDiscardHint').textContent=discardHint??'';
 $('leaveStay').querySelector('strong').textContent=stayLabel;
 $('leaveStayHint').textContent=stayHint;
 error.textContent='';name.maxLength=MAX_NAME;name.value=defaultName||'';
 box.hidden=false;icon();
 const close=()=>{box.hidden=true;};
 $('leaveStay').onclick=close;
 $('leaveDiscard').onclick=()=>{close();onDiscard?.();next();};
 $('leaveSave').onclick=()=>{
  try{onSave(name.value);close();next();}
  catch(e){error.textContent=e.message;}
 };
 name.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('leaveSave').click();}};
 name.focus();name.select();
}
// THE CAMERA, PUT EXACTLY SOMEWHERE (lab.camera; since the 1.0 polish also the
// studio save's picture step, course-file.js `pictureViews`). The pose forms are
// lab.camera's, described there.
function placePose(o={}){
 let x=o.x??0,z=o.z??0,yaw=(o.yaw??0)*Math.PI/180;
 // `fromPin`: that many metres from the pin, on the line back toward the tee
 // turned `around` degrees about the pin, looking at it -- a green seen from
 // wherever a putt is read, whatever shape the hole is.
 // `fromGreen` is the same about the green's centre, which stays put when the
 // cup moves -- for comparing two versions of a green whose cups differ.
 if(o.fromPin!==undefined||o.fromGreen!==undefined){const h=world.holes[o.hole??round.hole],pin=o.fromGreen!==undefined?h.worldGreen:h.worldPin,tee=h.worldTee,far=o.fromGreen??o.fromPin;
  const a=Math.atan2(tee.x-pin.x,tee.z-pin.z)+(o.around??0)*Math.PI/180;
  x=pin.x+Math.sin(a)*far;z=pin.z+Math.cos(a)*far;yaw=Math.atan2(pin.x-x,pin.z-z);}
 else if(o.hole!==undefined){const h=world.holes[o.hole];const p=h.toWorld({x:o.across??0,z:o.along??0});x=p.x;z=p.z;
  const aim=o.look==='tee'?h.worldTee:o.look==='pin'||o.look===undefined?h.worldPin:null;
  yaw=aim?Math.atan2(aim.x-x,aim.z-z):o.look==='sun'?yaw:(o.look??0)*Math.PI/180;}
 const sun=view.sunDir;
 if(o.look==='sun'||o.yaw==='sun')yaw=Math.atan2(sun.x,sun.z);
 const y=world.height(x,z)+(o.height??2);
 const pitchDeg=o.pitch==='sun'?Math.asin(Math.max(-1,Math.min(1,sun.y/sun.length())))*180/Math.PI-12:(o.pitch??-10);
 const pitch=pitchDeg*Math.PI/180;
 view.placeCamera({x,y,z},yaw,pitch);
 return {x:+x.toFixed(1),y:+y.toFixed(1),z:+z.toFixed(1),yaw:+(yaw*180/Math.PI).toFixed(1),pitch:+pitchDeg.toFixed(1)};
}
// A PICTURE OF THE COURSE (the 1.0 polish; docs/UI_POLISH.md, *A picture for
// every saved course*): the frame on screen now, drawn at once and read back
// in the same task -- the WebGL canvas keeps its picture until it is shown, so
// no copy of every frame is needed -- cropped to 16:9 and scaled to
// course-file.js `PICTURE`. The ball and the aim line are left out. Only the
// 3D picture: nothing on the page (the box, the bar) is in it.
function takeCoursePicture(){
 const hide=[view.aimLine,view.aimRing,view.ballRing,view.ball,view.ballHalo,view.aimPath,view.shotTrail].filter(o=>o&&o.visible);
 for(const o of hide)o.visible=false;
 try{
  view.render(0);
  const src=view.renderer.domElement,{width:W,height:H,quality}=PICTURE,a=W/H;
  let cw=src.width,ch=cw/a;if(ch>src.height){ch=src.height;cw=ch*a;}
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.drawImage(src,(src.width-cw)/2,(src.height-ch)/2,cw,ch,0,0,W,H);
  const url=c.toDataURL('image/webp',quality);
  return pictureOk(url)?url:c.toDataURL('image/jpeg',.8);
 }finally{for(const o of hide)o.visible=true;}
}
// The save box's picture step: the view as it is taken at once (so one press
// still saves, with a picture), then the suggested views, This view again,
// and Frame it yourself -- the box steps aside, the player flies, Enter takes
// it and the box comes back; Esc comes back without one.
let savePicture=null,savePictureView='here',framingPicture=null;
function showSavePicture(){
 const box=$('leavePic'),img=$('leavePicImg'),views=$('leavePicViews');
 box.hidden=false;
 const set=(url,id)=>{savePicture=url;savePictureView=id;img.src=url||'';img.hidden=!url;for(const b of views.children)b.classList.toggle('on',b.dataset.view===id);};
 const choices=[...pictureViews(world).map(v=>({...v,take:()=>{placePose(v.pose);return takeCoursePicture();}})),
  {id:'here',label:'This view',take:()=>takeCoursePicture()}];
 views.innerHTML='';
 for(const v of choices){const b=document.createElement('button');b.type='button';b.dataset.view=v.id;b.textContent=v.label;b.onclick=()=>set(v.take(),v.id);views.append(b);}
 const own=document.createElement('button');own.type='button';own.dataset.view='own';own.textContent='Frame it yourself';
 own.onclick=()=>{
  const name=$('leaveName').value;$('leaveNotice').hidden=true;
  toast('Fly to the view you want, then press Enter to take it. Esc goes back.');
  framingPicture=take=>{framingPicture=null;if(take){savePicture=takeCoursePicture();savePictureView='own';}askCourseName(name,true);};
 };
 views.append(own);
 if(savePicture)set(savePicture,savePictureView);else set(takeCoursePicture(),'here');
}
// Enter or Esc while framing your own picture, before anything else hears them.
window.addEventListener('keydown',e=>{
 if(!framingPicture||e.repeat)return;
 if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();e.stopImmediatePropagation();framingPicture(true);}
 else if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();framingPicture(false);}
},true);
// Saving keeps the picture beside the course (course-pictures.js), and the
// course's cards show it from then on.
function saveWithPicture(value){
 const rec=saveCourse({name:value,settings});
 const pic=savePicture;savePicture=null;
 if(pic){coursePics.set(rec.id,pic);pictureStore.put(rec.id,pic);}
 toast(`Saved “${rec.name}”.`);
 return rec;
}
// SAVE COURSE IN THE STUDIO asks for the name in a box over the landscape
// rather than opening the whole Saved courses screen (owner, 20 October 2026),
// and since the 1.0 polish takes its picture there too.
function askCourseName(name,keepPicture=false){
 // A fresh save starts with the view as it is; back from framing one's own,
 // the picture just taken stays.
 if(!keepPicture){savePicture=null;savePictureView='here';}
 askBeforeLeaving({
  title:'Save this course',
  body:'It keeps the landscape and a picture: players, format and tees are chosen when you play it.',
  nameLabel:'Name this course',defaultName:name??playingCourseName(),
  saveLabel:'Save',saveHint:'Keep it in Saved courses',
  discardHint:null,
  stayLabel:'Go back',stayHint:'Carry on shaping it',
  onSave:value=>{saveWithPicture(value);},
  next:()=>{},
 });
 showSavePicture();
}

// A studio landscape lives only in memory until it is saved. Saved from here,
// it keeps a picture of the view as it is.
function guardStudio(next){
 if(appMode!=='studio'||studioSaved())return next();
 askBeforeLeaving({
  title:'Leave the studio without saving?',
  body:'This landscape only exists while you are shaping it. Save it to your library to come back to it later, or leave and let it go.',
  nameLabel:'Name this course',defaultName:playingCourseName(),
  saveHint:'Keep it in Saved courses',
  discardHint:'This landscape is gone for good',
  onSave:value=>{savePicture=takeCoursePicture();saveWithPicture(value);},
  next,
 });
}

// A round worth keeping is one that has actually been played: a fresh round
// nobody has hit a shot on is not worth interrupting someone over, and the
// menu backdrop and the studio both keep throwaway rounds that must never
// prompt.
function roundWorthSaving(){
 if(appMode!=='play'||menuBackdrop||!round||round.finished||challenge)return false;
 return round.hole>0
  ||round.strokes?.some(n=>n>0)
  ||round.cards?.some(row=>row.some(Number.isFinite));
}

function guardRound(next){
 // A BALL STILL IN THE AIR LANDS FIRST (audit 5, 22 October 2026). Leaving
 // mid-flight used to skip this question -- nothing had landed yet, so the
 // round looked unplayed -- and tore the round down under a flight that never
 // ended: the menu never came and the next frame read a shot that was gone.
 // Skipping to where it stops (Enter does the same) counts the shot, so the
 // round is worth saving and the question is asked.
 if(flight)finishShot();
 // Leaving an online round leaves the room too (onlineLeaveRound); the round
 // as it stands can still be kept below, and played on alone.
 if(online?.phase==='playing')onlineLeaveRound();
 if(!roundWorthSaving())return next(false);
 // `next` hears whether the round was saved: leaving for the menu keeps a saved
 // one behind Continue (returnToMenu).
 let kept=false;
 askBeforeLeaving({
  title:'Leave this round?',
  body:'Your round is only kept while you are playing it. Save it to pick up exactly where you left off — same lie, same scores.',
  nameLabel:'Name this round',
  defaultName:suggestName(round,settings,BIOMES[settings.biome]?.title),
  saveHint:`Keep it in your saved rounds (up to ${MAX_ROUNDS})`,
  discardHint:'This round and its scores are gone',
  onSave:value=>{const rec=saveRound({name:value,...saveRecord()});kept=true;toast(`Saved “${rec.name}”. Resume it from Saved rounds.`);},
  // Only the ROUND guard clears the slot. Leaving the studio without saving
  // discards a landscape, which has nothing to do with the round waiting behind
  // Continue -- clearing it there would throw away someone else's work.
  onDiscard:clearSave,
  next:()=>next(kept),
 });
}

// The one way out of play or the studio.
//
// Every mode change goes through the menu, and the menu always grows a fresh
// showcase hole. That is what keeps the two modes from sharing a world: before
// this, leaving the studio for play simply flipped a flag and the landscape you
// were shaping silently became the course you played.
// `ask: false`: out of a round without the question whether to keep it (an
// online guest whose host has left: onlineEnded).
async function returnToMenu({ask=true}={}){
 const leave=()=>{
  stopTour();closePanel();cancelAdvance();popups?.closeAll();rangeMode=false;closeRangeBox();restoreCourse();timeScale=1;view.config.freeFloor=1.2;
  
  toggleClockPop(false);closeMenuDrop();endRelief();
  pendingRound=null;
 };
 if(appMode==='studio')return guardStudio(async()=>{leave();await growBackdrop();});
 // CONTINUE AFTER SAVE AND LEAVE (the owner, 22 October 2026, after audit 5).
 // The round's slot is still on this device, and Continue offered it after a
 // reload -- but leaving dropped it, so the menu had no Continue until then.
 // A saved round waits behind Continue exactly as a reloaded one does: as the
 // pending round, on the settings it was played on (the menu's showcase hole
 // has its own and leaves them alone).
 const out=async kept=>{const back=kept&&!rangeMode?round:null;leave();pendingRound=back;await growBackdrop();};
 // (A ball still in the air is dropped, not landed: there is no round to count it on.)
 if(appMode==='play'){if(!ask){if(flight){flight=null;view.trackingBall=false;view.setTrail([]);}return out(false);}return guardRound(out);}
 leave();openMenu();
}

// Generation blocks the main thread, so it needs the overlay.
// The menu opens inside the wait, so its camera's first frames are drawn under
// the overlay (whileGenerating waits for them to run smoothly) rather than on
// screen.
const growBackdrop=()=>whileGenerating('Growing a hole…',async report=>{leaveBackdrop();await loadMenuBackdrop(report);openMenu();});
function markStudioDirty(){if(appMode!=='studio')return;studioDirty=true;studioRepaint();}
// The 1.0 studio's changed list, slab, chip and right-hand column, redrawn at
// most once a frame however many inputs a slider fires (ui-studio.js).
function studioRepaint(){if(studioRepaint.q)return;studioRepaint.q=requestAnimationFrame(()=>{studioRepaint.q=0;studioSheet?.paint();updateStudioState();});}
// What the settings panel says now against the landscape as grown. With the
// panel closed its controls are gone, so the last list stands until the
// landscape is regrown.
function studioChanges(){
 if(panel!=='course'||!$('courseHoles'))return studioChangeList;
 const read=k=>{const el=$(k);return !el?undefined:el.type==='checkbox'?el.checked:el.value;};
 const list=settingsChanges(SETTINGS,settings,read);
 const add=(key,label,from,to)=>{if(String(from)!==String(to))list.push({key,label,from,to,unit:''});};
 add('courseHoles','Holes',settings.holes,Number($('courseHoles').value));
 if($('seed'))add('seed','Seed',settings.seed,$('seed').value.trim()||'EVERGREEN');
 if(studioBiome)add('biome','Landscape',BIOMES[settings.biome]?.name||settings.biome,BIOMES[studioBiome]?.name||studioBiome);
 studioChangeList=list;
 return list;
}
// Studio keeps a throwaway round alive so the renderer, camera and map keep
// working; the play HUD is simply hidden.
// Opening the studio from the menu asks what to grow before growing anything.
// It used to build from whatever settings happened to be loaded, so the first
// thing most people did was open Settings and regenerate -- one wasted build of
// a course nobody asked for. The menu's camera keeps passing over its showcase
// hole behind the panel while you choose.
let studioSetup=false;
// The range gets the same courtesy the other modes get: a chance to set the
// group and the distance BEFORE the world is built, rather than walking in and
// discovering the settings are somewhere else.
let rangeSetup=false,rangeSetupHit='mats',rangeSetupStep=0;
// Endless gets one too. It has no course to choose -- every hole is grown from
// the run's own seed -- so this panel is the round half only: format, tees,
// putting and who is playing.
let endlessSetup=false,weeklySetup=false,challengeSetup=false,challengePick='closest',rivalSetup=false,rivalStep=0,rivalPick='';
function openStudioSetup(){
 // Leave the range behind BEFORE the panel renders. The studio grows
 // landscapes and a range is not one, and the panel has to show the course's
 // own numbers -- doing this later would either display the range's settings or
 // throw away the choices just made in the panel.
 rangeMode=false;closeRangeBox();restoreCourse();
 settings=courseOnly(settings);
 studioSetup=true;
 openPanel('course');
}
async function enterStudio(){
 stopTour();closePanel();popups?.closeAll();
 // Last resort, and deliberately only a strip: by here the player's studio
 // settings are already in `settings`, so restoring the remembered course would
 // discard them. `openStudioSetup` does the real cleanup before the panel opens.
 rangeMode=false;closeRangeBox();
 settings=courseOnly(settings);
 // ALWAYS grows its own landscape, not only when arriving from the menu's
 // showcase hole. Skipping the rebuild when entering from play meant the studio
 // opened on the exact course you had been playing -- the shared-world problem
 // the mode split exists to remove, just in the other direction.
 await whileGenerating('Growing the landscape…',async report=>{
  // The studio opens at midday too, like a round built in it. Without this a
  // player whose clock had never been set -- anyone opening the studio before
  // their first round, which is most people trying the demo -- landed in it at
  // midnight, because an unset hour reads as 0:00.
  leaveBackdrop();lightsOffForRound();clockForRound();
  challenge=null;round=new Round({holes:settings.holes===18?18:9,tee:round.tee,putting:round.putting});
  // The studio has no wind of its own (its Wind box went with schema 49): the
  // preview flies Light from 65 degrees, today's old default (PLACED). It is
  // always summer (the owner, 5 December 2026): `settings` still holds the last
  // round's season, a play key `courseOnly` keeps.
  mintWind(settings,round,STEADY_WIND);setRoundWeather(settings,'steady');settings.season='summer';
  await prepareWorld(report);
  loadCourse();
 });
 setMode('studio');studioDirty=false;studioChangeList=[];updateStudioState();
 // Land flying, not behind the settings panel. Keys are ignored while a panel
 // is open -- they have to be, the seed field is a text input -- so opening one
 // here meant the studio always started with its camera parked.
 closePanel();
 cameraMode('free');view.flyToHole(round.hole);updateExplorer();
}
async function regenerateStudio(){
 if(!applyStudioSettings())return;
 await whileGenerating('Growing the landscape…',async report=>{
  challenge=null;round=new Round({players:round.players,mode:'stroke',holes:settings.holes,tee:round.tee,putting:round.putting});
  mintWind(settings,round,STEADY_WIND);setRoundWeather(settings,'steady');settings.season='summer';
  await prepareWorld(report);
  loadCourse();studioDirty=false;studioChangeList=[];setMode('studio');updateStudioState();
  cameraMode('free');view.flyToHole(0);updateExplorer();
 });
 toast(shortfall()||'Landscape rebuilt.');
}
// Reads every generation control the studio rendered and validates the result
// as a whole, so a bad combination is refused before a long rebuild starts.
function applyStudioSettings(){
 const error=$('studioError')||$('libraryError');
 try{
  const next={...settings};
  for(const f of SETTINGS)if(f.kind==='range'||f.kind==='int'){const el=$(f.key);if(el)next[f.key]=Number(el.value);}
  if($('courseHoles'))next.holes=Number($('courseHoles').value);
  for(const f of SETTINGS)if(f.kind==='choice'){const el=$(f.key);if(el)next[f.key]=el.value;}
  for(const f of SETTINGS)if(f.kind==='toggle'){const el=$(f.key);if(el)next[f.key]=el.checked;}
  for(const f of SETTINGS)if(f.kind==='drawing'){const el=$(f.key);if(el)next[f.key]=el.value;}
  if($('seed'))next.seed=$('seed').value.trim()||'EVERGREEN';
  if(studioBiome)next.biome=studioBiome;
  settings={...settings,...validateSettings(next)};
  if(error)error.textContent='';
  return true;
 }catch(e){if(error)error.textContent=e.message;toast(e.message);return false;}
}
// A generator change cannot be migrated: the same seed simply grows different
// ground. Put the choice to the player instead of rebuilding underneath them.
// Resuming is the mirror of saving: the same record, rebuilt. It goes through
// the same guards as any other entry into play, so resuming from the studio
// asks about the landscape first.
function resumeRound(id){
 const rec=findRound(id);
 if(!rec){toast('That round is no longer saved.');return openPanel('round');}
 const go=async()=>{
  try{
   const next=Round.restore(rec.round);
   await whileGenerating('Rebuilding the course…',async report=>{
    leaveBackdrop();pendingRound=null;staleGenerator=false;
    challenge=null;round=next;shotLog={uid:next.uid,list:normaliseShots(rec.shots)};settings=next.endless?endlessFor(next.seed,next.hole,rec.settings):resumedSettings(settings,rec.settings);
    applyPlaySettings();
    await prepareWorld(report);
    loadCourse();
    if(rec.camera&&typeof rec.camera==='object'){
     applyRoundCamera(rec.camera);
     if(view.config.mode==='putt')view.config.mode='player';
    }
   });
   closePanel();setMode('play');
   // A round saved against older ground gets the same warning a stale autosave
   // does, rather than quietly putting the ball somewhere that no longer exists.
   if(rec.generator!==(rec.round?.endless?GENERATOR_VERSION:generatorFor(rec.settings)))showVersionNotice();
   else toast(`Resumed “${rec.name}”.`);
  }catch(e){toast('That round could not be rebuilt.');}
 };
 if(appMode==='studio')return guardStudio(go);
 if(appMode==='play')return guardRound(go);
 go();
}
function showVersionNotice(){
 const box=$('versionNotice');box.hidden=false;updateHUD();
 $('versionContinue').onclick=()=>{box.hidden=true;save();updateHUD();toast('Playing on the rebuilt landscape.');};
 $('versionFresh').onclick=()=>{box.hidden=true;challenge=null;round=new Round({players:round.players,mode:round.mode,holes:round.holes===18?18:9,tee:round.tee,putting:round.putting,shortTees:!!round.shortTees});mintWind(settings,round,{wind:windOf(settings).wind});loadCourse();toast('Fresh round started on this course.');};
 $('versionContinue').focus();
}
// The top nav shows where you are. A panel with its own tab (the scorecard)
// claims the highlight while it is open; otherwise the current mode does, so
// the studio tab stays lit for as long as you are in the studio.
function syncNav(){
 // PLAY AND COURSE STUDIO ARE WAYS IN, so they go once you are in. Offering
 // "Play" to somebody already playing means starting a different round from
 // what looks like a settings menu, and "Course studio" mid-round is a guarded
 // exit dressed as a nav item. Main menu is still one click away and is where
 // both of them live.
 for(const id of ['dropPlay','dropStudio'])if($(id))$(id).hidden=appMode!=='menu';
 // The top bar no longer has mode tabs, so "where am I" is said outright.
 const label=appMode==='play'&&round.endless?'Endless':({play:'Play',studio:'Course studio',menu:'Main menu'}[appMode]||'Play');
 const pill=$('modePill');
 pill.textContent=label;
 pill.dataset.mode=appMode==='play'&&round.endless?'endless':appMode;
 $('scoreNav').classList.toggle('active',panel==='score');
}
// THE GROUP EDITOR, shared by the round panel and the practice one.
//
// A "+" under the last row while there is room, and a trash on every golfer but
// the first -- the first is whoever owns the session and there has to be one.
// The draft is held here rather than scraped out of the DOM at commit time,
// because a count dropdown and a list of rows can disagree and this cannot.
let groupDraft=null;
// "PLAYS WITH" AND THE HAND are only asked once a launch monitor has ever
// connected on this device (spec Q14): until then everyone is on the Swing
// Meter and the hand is something only a monitor is told.
// The tee sets' own colours, for the dots on a golfer's tee buttons.
const TEE_DOT={black:'#1c1d21',blue:'#2b5fb4',white:'#f4f1e8',silver:'#aab1ba',gold:'#d0a028',red:'#b8322b'};
// THE SETS A GOLFER CAN CHOOSE (tees.js; the owner, 10 November 2026: up to
// six on a built course, three on a generated one): the built course's own
// when it is in memory, all six when it is built but not loaded yet (the
// nearest is played), a generated course's three otherwise.
function setupTees(){
 if(!settings.built)return GENERATED_TEES;
 const doc=builtStore.now(settings.built);
 return doc?(courseSets(doc.holes)??GENERATED_TEES):TEE_ORDER;
}
// A set's letter on a seat's button: black and blue both start with B.
const teeLetter=(t,sets)=>sets.includes('black')&&sets.includes('blue')&&(t==='black'||t==='blue')?(t==='black'?'Bk':'Bl'):t[0].toUpperCase();
// The Playing tee list, rebuilt when the course's sets change.
function syncTeeSelect(tees){
 const sel=$('activeTee'),sets=TEE_ORDER.filter(t=>tees&&tees[t]),key=sets.join();
 if(!sel||!sets.length||sel.dataset.sets===key)return;
 sel.dataset.sets=key;sel.innerHTML=sets.map(t=>`<option value="${t}">${teeName(t)} tees</option>`).join('');
}
const bridgeSeen=()=>{if(monitorConnected)return true;try{return !!localStorage.getItem(BRIDGE_KEY);}catch{return false;}};
function groupEditor(hostId,start,onChange){
 const host=$(hostId);if(!host)return null;
 // Kept so the seats can be drawn again alone (seatGuestsNow, online play).
 if(hostId==='playerRows')groupEditor.onChange=onChange;
 // `seat` is the id this golfer already holds in the round. It rides through the
 // editor so that removing a row removes THAT golfer's card rather than the last
 // one in the list. A row added here has none, which is what marks it as new.
 //
 // EVERY ROW IS A PROFILE. `profile` is the one picked; a row with none is a new
 // player, whose name is typed and who becomes a profile when the group is
 // applied (`readDraft`). A golfer from a save older than profiles is matched by
 // name, and becomes a new player if nobody on this device has that name.
 // A COMPUTER GOLFER'S ROW keeps its `cpu` record and has no profile (the
 // fairway-tour goal; src/ai/seat.js).
 // AN ONLINE GUEST'S ROW (online play) is their golfer as they brought it:
 // no profile here, never matched to one by name.
 const draft=start.map(p=>{if(isComputer(p))return {profile:null,name:p.name,team:p.team,hand:'RH',input:'cpu',cpu:p.cpu,tee:p.tee||null,seat:p.id};
  // Only a guest in the room open now: a seat left from an earlier online
  // round (the last round's group, Play again) is an ordinary golfer here.
  if(p.online&&onlineGuestIn(p.online))return {profile:null,name:p.name,team:p.team,hand:p.hand||'RH',input:p.input==='monitor'?'monitor':'meter',tee:p.tee||null,online:p.online,seat:p.id};
  const prof=findProfile(profiles,p.profile)||profileByName(profiles,p.name);
  return {profile:prof?.id??null,name:prof?.name??p.name,team:p.team,hand:p.hand||prof?.hand||'RH',input:p.input||prof?.input||'monitor',tee:p.tee||prof?.tee||null,seat:p.id};});
 groupDraft=draft;
 const NEW='__new',CPU='__cpu';
 // The person a Matched computer golfer is matched to: the first golfer in
 // the group with a profile, else the main profile.
 const personIndex=()=>{const q=findProfile(profiles,draft.find(d=>d.profile)?.profile)||mainProfile(profiles);return q?profileSummary(q).handicap?.index??null:null;};
 const makeComputer=(p,level='matched')=>{const i=draft.indexOf(p),nth=draft.slice(0,Math.max(0,i)).filter(d=>d.input==='cpu').length;
  const c=computerSeat({level,personIndex:personIndex(),nth,used:draft.filter(d=>d!==p&&d.cpu).map(d=>d.cpu.id),seed:`${round.uid}|${i}`});
  Object.assign(p,{profile:null,name:c.name,input:'cpu',cpu:c.cpu,hand:'RH'});};
 const paint=()=>{
  const taken=i=>new Set(draft.filter((q,j)=>j!==i&&q.profile).map(q=>q.profile));
  // Main first, then everyone else in the order they joined -- the same order
  // as the switcher on My profile.
  const everyone=profiles?[mainProfile(profiles),...profiles.profiles.filter(p=>p.id!==profiles.main)]:[];
  // The dot is shown where the group is BUILT, not only where it is scored:
  // otherwise the first time anyone sees a golfer's colour is a tracer over a
  // fairway, with nothing on screen tying it to a name.
  // A SEAT EACH (round 13): the colour, the ball in its frame, who it is (the
  // picker), title, level and handicap, the golfer's own tee, and -- once a
  // monitor has been seen -- what they play with and which hand they swing.
  const teeOf=p=>p.tee||round.tee||'blue',tees=setupTees();
  const seatPick=(label,id,aria,opts,value)=>`<div class="seat-pick"><span class="seat-k">${label}</span><span class="seat-line"><button type="button" class="seat-arrow" data-step="-1" tabindex="-1" aria-hidden="true">◀</button><span class="seat-val"><b>${escape((opts.find(o=>o[0]===value)||opts[0])[1].toUpperCase())}</b><select id="${id}" aria-label="${aria}">${opts.map(([v,t])=>`<option value="${v}" ${v===value?"selected":""}>${t}</option>`).join("")}</select></span><button type="button" class="seat-arrow" data-step="1" tabindex="-1" aria-hidden="true">▶</button></span></div>`;
  host.innerHTML=draft.map((p,i)=>{const q=p.profile&&findProfile(profiles,p.profile),lv=q?levelOf(q.xp).level:0,hc=q?profileSummary(q).handicap?.index:null;
   if(p.online){const away=online?.session?.members?.get(p.online)?.state==='away';
    return `<div class="player-row seat online-seat" data-seat="${i}"><span class="player-mark"><span class="player-dot" style="background:${playerColour(i)}" aria-hidden="true"></span><span class="seat-guest" aria-hidden="true">⇄</span></span>`
    +`<div class="player-who ${nameSize(p.name)}"><strong class="online-seat-name">${escape(p.name)}</strong><span class="player-sub">ONLINE · BETA · ${away?'CONNECTION LOST':p.input==='monitor'?'LAUNCH MONITOR':'SWING PAD'}</span></div>`
    +`<span class="seat-tees" role="group" aria-label="${escape(p.name)} tee">${tees.map(t=>`<button type="button" class="seat-tee" data-seat-tee="${t}" aria-pressed="${teeFor(teeOf(p),tees)===t}" aria-label="${teeName(t)} tees" title="${teeName(t)} tees"><i style="background:${TEE_DOT[t]}"></i>${teeLetter(t,tees)}</button>`).join('')}</span>`
    +`<select id="team${i}" aria-label="${escape(p.name)} team"><option value="A" ${p.team==='A'?'selected':''}>Team A</option><option value="B" ${p.team==='B'?'selected':''}>Team B</option></select>`
    +(draft.length>1?`<button class="small-icon drop-player" data-drop="${i}" aria-label="Remove ${escape(p.name)}"><i data-lucide="trash-2"></i></button>`:`<span class="drop-spacer" aria-hidden="true"></span>`)
    +`</div>`;}
   return `<div class="player-row seat${bridgeSeen()?' play':''}" data-seat="${i}">`
   +`<span class="player-mark"><span class="player-dot" style="background:${playerColour(i)}" aria-hidden="true"></span>${q?ballAvatar(q,'tiny'):'<span class="seat-guest" aria-hidden="true">+</span>'}</span>`
   +`<div class="player-who ${nameSize(q?q.name:(p.name||"New player"))}"><select id="who${i}" aria-label="Player ${i+1}">`
   +everyone.filter(o=>!taken(i).has(o.id)).map(o=>`<option value="${o.id}" ${o.id===p.profile?'selected':''}>${escape(o.name)}</option>`).join('')
   +`<option value="${NEW}" ${p.profile||p.cpu?'':'selected'}>New player…</option>`
   +`<option value="${CPU}" ${p.cpu?'selected':''}>${p.cpu?escape(p.name):'Computer golfer (beta)'}</option></select>`
   +(p.profile||p.cpu?'':`<input aria-label="Player ${i+1}'s name" id="name${i}" maxlength="${MAX_PLAYER_NAME}" placeholder="New player's name" value="${escape(p.name||'')}">`)
   // Round 14: the title on its own line (ending in ... if it must), then level and handicap.
   +(p.cpu?`<span class="player-sub">COMPUTER · BETA${p.cpu.nation?' · '+escape(p.cpu.nation):''}${p.cpu.level==='adaptive'?' · ADAPTIVE':''}</span><span class="player-hcp">HCP ${escape(String(p.cpu.handicap))}</span>`
    :q?`<span class="player-sub">${escape((titleName(looksOf(q).title)||badgeName(lv)).toUpperCase())}</span><span class="player-hcp">LV ${lv} · HCP ${Number.isFinite(hc)?hc.toFixed(1)
     // No sim handicap yet (fewer than three rounds): one the golfer knows,
     // for net rounds until the game has its own (the fairway-tour goal, Q8).
     :`<input class="seat-hcp" id="typed${i}" type="number" inputmode="decimal" min="-6" max="54" step="0.1" placeholder="—" aria-label="${escape(q.name)}'s handicap, until Fairway has one" title="Your handicap, for net rounds until Fairway works one out" value="${Number.isFinite(q.typedIndex)?q.typedIndex:''}">`}</span>`:'<span class="player-sub">A GUEST BECOMES A PROFILE</span>')
   +`</div>`
   +(p.cpu?seatPick('Plays like',`level${i}`,`Player ${i+1}'s standard`,LEVELS.map(([v,t])=>[String(v),t]),String(p.cpu.level??p.cpu.handicap)):'')
   +`<span class="seat-tees" role="group" aria-label="Player ${i+1} tee">${tees.map(t=>`<button type="button" class="seat-tee" data-seat-tee="${t}" aria-pressed="${teeFor(teeOf(p),tees)===t}" aria-label="${teeName(t)} tees" title="${teeName(t)} tees"><i style="background:${TEE_DOT[t]}"></i>${teeLetter(t,tees)}</button>`).join('')}</span>`
   +`<select id="team${i}" aria-label="Player ${i+1} team"><option value="A" ${p.team==='A'?'selected':''}>Team A</option><option value="B" ${p.team==='B'?'selected':''}>Team B</option></select>`
   // Round 14 (frame c-play2l): each picker a label line, then its value on a
   // full-width line with an arrow at each end; the select is still there,
   // see-through over the value, so a click (or a test) can open it.
   +(bridgeSeen()&&!p.cpu?seatPick("Plays with",`input${i}`,`Player ${i+1} plays with`,[["monitor","Launch monitor"],["meter","Swing pad"]],p.input==="meter"?"meter":"monitor")
    +seatPick("Swings",`hand${i}`,`Player ${i+1} handedness`,[["RH","Right"],["LH","Left"]],p.hand==="LH"?"LH":"RH"):'')
   // EVERY GOLFER CAN BE REMOVED, not everyone except the first. The rule is
   // that a round needs one golfer, and this enforced a different one: row zero
   // had no remove button at all, so the only way to drop the first name was to
   // remove everyone else and retype it. The spacer keeps the last remaining
   // row aligned with the others.
   +(draft.length>1?`<button class="small-icon drop-player" data-drop="${i}" aria-label="Remove ${escape(p.name||'player '+(i+1))}"><i data-lucide="trash-2"></i></button>`
      :`<span class="drop-spacer" aria-hidden="true"></span>`)
   +`</div>`;}).join('')
   +(draft.length<4?`<button class="secondary add-player" data-add><i data-lucide="plus"></i> Add player</button><button class="secondary add-player" data-add-cpu><i data-lucide="bot"></i> Add computer golfer <span class="beta-tag">BETA</span></button>`:'');
  icon();
  draft.forEach((p,i)=>{
   if(p.online){$('team'+i).onchange=e=>{p.team=e.target.value;onChange?.();};return;}
   $('who'+i).onchange=e=>{
    const v=e.target.value;
    if(v===CPU){if(!p.cpu)makeComputer(p);}
    else if(v===NEW){p.profile=null;p.name='';p.cpu=undefined;p.input='monitor';}else{const q=findProfile(profiles,v);p.cpu=undefined;p.profile=v;p.name=q?.name??'';p.hand=q?.hand||'RH';p.input=q?.input||'monitor';p.tee=q?.tee||p.tee;}
    paint();onChange?.();
    if(v===NEW)$('name'+i)?.focus();
   };
   if($('name'+i))$('name'+i).oninput=e=>{p.name=e.target.value;};
   $('team'+i).onchange=e=>{p.team=e.target.value;onChange?.();};
   if($('hand'+i))$('hand'+i).onchange=e=>{p.hand=e.target.value;};
   if($('input'+i))$('input'+i).onchange=e=>{p.input=e.target.value;};
   if($('level'+i))$('level'+i).onchange=e=>{const v=e.target.value;makeComputer(p,v==='matched'||v==='adaptive'?v:Number(v));paint();onChange?.();};
   if($('typed'+i))$('typed'+i).onchange=e=>{const v=e.target.value.trim(),n=Number(v);if(p.profile)setProfilePlay(profiles,p.profile,{typedIndex:v===''?null:Number.isFinite(n)?n:undefined});};
  });
  const addCpu=host.querySelector('[data-add-cpu]');
  if(addCpu)addCpu.onclick=()=>{const row={profile:null,name:'',team:draft.length%2?'B':'A',hand:'RH',input:'cpu',tee:null,seat:undefined};draft.push(row);makeComputer(row);paint();onChange?.();};
  host.querySelectorAll('[data-seat-tee]').forEach(b=>b.onclick=()=>{const p=draft[Number(b.closest('[data-seat]').dataset.seat)];p.tee=b.dataset.seatTee;paint();onChange?.();});
  host.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{
   draft.splice(Number(b.dataset.drop),1);paint();onChange?.();});
  const add=host.querySelector('[data-add]');
  // A new row offers the next profile nobody in the group is using, and a new
  // player when everyone on the device is already playing.
  if(add)add.onclick=()=>{
   const used=new Set(draft.map(q=>q.profile)),free=everyone.find(q=>!used.has(q.id));
   draft.push({profile:free?.id??null,name:free?.name??'',team:draft.length%2?'B':'A',hand:free?.hand||'RH',input:free?.input||'monitor',tee:free?.tee||null,seat:undefined});
   paint();onChange?.();
   if(!free)$('name'+(draft.length-1))?.focus();};
 };
 paint();
 return draft;
}
// What the editor currently holds, cleaned up for `Round` -- and the moment a
// new player becomes a profile. A typed name that is already a profile on this
// device IS that profile rather than a second one with the same name. Throws,
// before anything is created, on an empty name or the same golfer twice.
function readDraft(){
 const rows=(groupDraft||[]).map((p,i)=>{
  if(p.input==='cpu'&&p.cpu)return {...p,computer:true};
  if(p.online&&onlineGuestIn(p.online))return {...p,remote:true};
  if(p.profile&&findProfile(profiles,p.profile))return {...p,prof:findProfile(profiles,p.profile)};
  const name=(p.name||'').trim();
  if(!name)throw Error(`Give player ${i+1} a name, or pick someone from the list.`);
  return {...p,typed:name,prof:profileByName(profiles,name)};
 });
 const seen=new Set();
 for(const r of rows){const key=r.computer?'cpu:'+(r.cpu.id||r.name):r.remote?'online:'+r.online:r.prof?.id??r.typed.toLowerCase();if(seen.has(key))throw Error(`${r.prof?.name??r.typed??r.name} is in the group twice.`);seen.add(key);}
 if(rows.length&&rows.every(r=>r.computer))throw Error('Add at least one person to the group: computer golfers play with you, not on their own.');
 return rows.map(r=>{
  if(r.computer)return {name:r.name.slice(0,24),team:r.team,hand:'RH',input:'cpu',cpu:r.cpu,...(r.tee?{tee:r.tee}:{}),seat:r.seat};
  if(r.remote)return {name:String(r.name).slice(0,24),team:r.team,hand:r.hand==='LH'?'LH':'RH',input:r.input==='monitor'?'monitor':'meter',online:r.online,...(isTee(r.tee)?{tee:r.tee}:{}),seat:r.seat};
  let prof=r.prof;
  if(!prof){const made=addProfile(profiles,r.typed);profiles=made.store;prof=made.profile;useMainProfile();}
  // Remembered for the next group this golfer joins.
  setProfilePlay(profiles,prof.id,{hand:r.hand,input:r.input,tee:r.tee});
  return {name:prof.name,profile:prof.id,team:r.team,hand:r.hand,input:r.input==='meter'?'meter':'monitor',...(r.tee?{tee:r.tee}:{}),seat:r.seat};
 });
}
// What each format is called in Saved rounds and a golfer's history.
const FORMAT_NAMES={stroke:'Stroke play',match:'Match play',scramble:'Scramble',skins:'Skins',stableford:'Stableford'};
const FORMAT_NOTES={stroke:'Each golfer plays their own ball. Lowest total wins.',scramble:'All teammates hit from the same lie. Choose one result for the next stroke; only that shot’s penalty counts. One or two teams are supported.',match:'Two sides compete hole by hole. Each side uses its lowest individual score (best ball). Singles works with one golfer per side. The match ends when the lead exceeds holes remaining.',skins:'Two to four golfers, each for themselves, playing every hole out as in stroke play. Every hole is worth a skin: the lowest score alone wins it, and a tie carries it to the next hole. Skins still carried after the last hole go unclaimed.',stableford:'Played like stroke play, scored in points: two for par, three for a birdie, one for a bogey, none for worse, so one bad hole costs no more than zero. With handicaps on, each golfer’s strokes come off first. Most points wins.'};
// `match` is false for endless: a match ends when the lead exceeds the holes
// remaining and an endless run has no last hole, so `Round` rejects the
// combination outright. Offering it and then throwing would be a worse answer.
// Skins stays: it needs no last hole -- each skin is paid as it is won and the
// carry simply runs on (the owner, 16 October 2026).
// `strokeOnly`: the course of the week, whose bests are strokes for the
// eighteen, so its format is fixed (the owner, 15 October 2026).
const formatFields=({match=true,strokeOnly=false}={})=>`<label class="field">Format<select id="roundMode"${strokeOnly?' disabled':''}><option value="stroke">${strokeOnly?'Stroke play only':'Stroke play'}</option>${strokeOnly?'':`<option value="scramble">Team scramble</option>${match?'<option value="match">Match play · best ball teams</option>':''}<option value="skins">Skins · two to four golfers</option><option value="stableford">Stableford · points per hole</option>`}</select></label>${strokeOnly||!match?'':`<label class="field">Scoring<select id="roundNet"><option value="gross">Gross · strokes as played</option><option value="net" ${round.handicaps?'selected':''}>Net · each golfer’s handicap strokes off</option></select></label>`}<label class="field">Play from<select id="roundTee">${setupTees().map(t=>`<option value="${t}" ${teeFor(round.tee,setupTees())===t?'selected':''}>${teeName(t)} tees</option>`).join('')}</select></label><label class="field">Order of play<select id="roundOrder">${PLAY_ORDERS.map(k=>`<option value="${k}" ${round.playOrder===k?'selected':''}>${ORDER_LABELS[k]}</option>`).join('')}</select></label><label class="field">Out of bounds<select id="roundOB">${Object.entries(OB_RULES).map(([k,v])=>`<option value="${k}" ${round.outOfBounds===k?'selected':''}>${v.label}</option>`).join('')}</select></label><label class="field">Lie penalty for launch-monitor shots<select id="roundMonLie"><option value="on" ${round.monitorLie?'selected':''}>On: rough and sand cost ball speed</option><option value="off" ${round.monitorLie?'':'selected'}>Off: monitor shots fly as measured</option></select></label><label class="field">Computer golfers’ shots<select id="roundCpuWatch">${WATCH.map(([k,t])=>`<option value="${k}" ${cpuWatch===k?'selected':''}>${t}</option>`).join('')}</select></label><label class="field">Caddie’s suggestion<select id="roundCaddie"><option value="auto" ${caddieMode==='auto'?'selected':''}>For swing pad golfers</option><option value="on" ${caddieMode==='on'?'selected':''}>For everyone</option><option value="off" ${caddieMode==='off'?'selected':''}>Off</option></select></label><label class="field">Course conditions<select id="roundConditions">${Object.entries(CONDITION_PRESETS).map(([k,p])=>`<option value="${k}">${p.label} · ${p.line}</option>`).join('')}<option value="custom">Your own mix · set each below</option></select></label><label class="field">Green speed<select id="roundStimp">${stimpOptions()}</select></label><label class="field">Green firmness<select id="roundGreens">${firmnessOptions('green')}</select></label><label class="field">Fairway firmness<select id="roundFairways">${firmnessOptions('course')}</select></label><label class="field">Putting<select id="roundPuttingMode">${PUTTING_MODES}</select></label><div id="roundPutting-distances">${puttingFields('roundPutting',playerPutting())}</div>`;
// THE WEATHER GROUP (piece 2, step C6, build step 4; the owner's mock-ups of 5
// December 2026, arrow pickers only, one help line under each): Wind (the
// four levels, Light first) and Weather (Settled, Changing; This week's only
// on the course of the week). Each option reads "<value> · <line>" for the
// picker (ui-lobby.js `optionWords`). MID-ROUND both are the round's own,
// fixed at the first tee: one disabled option each, so the picker shows
// them as text (a guest sees the host's). A friend's challenge plays the
// challenger's air: one plain line instead (`fixedAirLine`).
const WIND_LINES={none:'still air all round',light:'4 mph, a new direction each round',medium:'10 mph, a new direction each round',strong:'16 mph, a new direction each round'};
const WEATHER_LINES={steady:'the sky stays as it is all round',changing:'the wind shifts, a shower may come',forecast:'the week’s own sky and wind'};
const WIND_HELP='How hard it blows for the whole round. The direction is drawn when you tee off, and the wind chip shows it before every shot.';
const WEATHER_HELP='Changing: the wind shifts a little between shots, and a shower may come through in the second half of the round, softening the greens and fairways.';
// THE SEASON (schema 50; the owner, 5 December 2026): the third choice, looks
// only, so every kind of round offers it -- a friend's challenge too, whose
// fixed line stays about its wind and weather. Mid-round it is fixed as the
// other two are.
const SEASON_NAMES={spring:'Spring',summer:'Summer',autumn:'Autumn'};
const SEASON_LINES={spring:'fresh green and blossom',summer:'full green',autumn:'the leaves turn'};
const SEASON_HELP='Looks only: the trees and grass change with the season, and the ball plays the same.';
function seasonField(playing){
 if(playing)return `<label class="field">Season<select id="roundSeason" disabled><option>${escape(SEASON_NAMES[roundSeason(settings.season)])} · fixed at the first tee</option></select></label>`;
 return `<label class="field">Season<select id="roundSeason">${SEASONS.map(k=>`<option value="${k}" ${seasonPick===k?'selected':''}>${SEASON_NAMES[k]} · ${SEASON_LINES[k]}</option>`).join('')}</select></label><p class="note" id="roundSeasonHelp">${SEASON_HELP}</p>`;
}
// THE PAR 3 TEES (short-tees.js; piece 6, part 3, step 5; the owner, 6 December 2026: "Make the
// par three tees a toggle when setting up a round. They should not render of not turned on"). A
// house rule (ui-lobby.js `rulesColumn`). Not offered on the course of the week (its bests compare
// like with like) or a friend's challenge (it plays the challenger's, from the code); a built
// course plays its full course whatever is picked (`buildRoundOn`). Mid-round the round's own,
// fixed at the first tee.
function shortTeesField({kind='course',playing=false}={}){
 if(playing)return `<label class="field">Par 3 tees<select id="roundShortTees" disabled><option>${round.shortTees?'Par 3 tees':'Full course'} · fixed at the first tee</option></select></label>`;
 if(kind==='weekly'||kind==='friend')return '';
 return `<label class="field">Par 3 tees<select id="roundShortTees"><option value="off" ${shortTeesPick?'':'selected'}>Full course · every golfer from their own tees</option><option value="on" ${shortTeesPick?'selected':''}>Par 3 tees · every hole a par 3, about 80 to 150 yards</option></select></label>`;
}
function airFields({kind='course',playing=false}={}){
 if(playing){
  const l=WIND_LEVELS.find(x=>x.mph===windOf(settings).wind),wn=l?l.name:`${Math.round(Number(windOf(settings).wind)||0)} mph`;
  return seasonField(true)+`<label class="field">Wind<select id="roundWind" disabled><option>${escape(wn)} · fixed at the first tee</option></select></label><label class="field">Weather<select id="roundWeather" disabled><option>${escape(WEATHER_NAMES[weatherChoice(settings.weather)])} · fixed at the first tee</option></select></label>`;
 }
 if(kind==='friend'){const pick=listRivals().find(r=>r.id===rivalPick);return seasonField(false)+`<p class="note" id="roundAirFixed">${escape(pick?fixedAirLine('friend',{rules:pick.rules}):'You play in your friend’s wind and weather.')}</p>`;}
 const weekly=kind==='weekly',wv=weekly?weekWeather:weatherPick;
 return seasonField(false)+`<label class="field">Wind<select id="roundWind">${WIND_LEVELS.map(l=>`<option value="${l.id}" ${windPick===l.id?'selected':''}>${l.name} · ${WIND_LINES[l.id]}</option>`).join('')}</select></label><p class="note" id="roundWindHelp">${WIND_HELP}</p>`
  +`<label class="field">Weather<select id="roundWeather">${['steady','changing',...(weekly?['forecast']:[])].map(k=>`<option value="${k}" ${wv===k?'selected':''}>${WEATHER_NAMES[k]} · ${WEATHER_LINES[k]}</option>`).join('')}</select></label><p class="note" id="roundWeatherHelp">${WEATHER_HELP}${weekly?' This week’s: the week’s own forecast and wind strength, the same for everyone.':''}</p>`;
}
// THE THREE COURSE CONDITIONS (turf.js), as the options of a drop-down each:
// green speed in Stimp feet with a word beside it, and the two firmnesses.
const stimpOptions=()=>{let s='';for(let v=STIMP_RANGE.min;v<=STIMP_RANGE.max+1e-9;v+=STIMP_RANGE.step)s+=`<option value="${v}">Stimp ${v} · ${stimpWord(v)}</option>`;return s;};
const firmnessOptions=kind=>FIRMNESS_NAMES.map(n=>`<option value="${n}">${FIRMNESS_LABELS[n]} · ${FIRMNESS_LINES[kind][n]}</option>`).join('');
// Shows the conditions in force on a set of those controls (ids prefixed
// `id`), and wires them: a preset sets all three, any one of the three can then
// be moved on its own, and every change applies at once to this round and the
// rounds after it. A Stimp or firmness between the listed steps (the range's
// lab can set one) is shown as the nearest step and kept until a control moves.
function wireConditions(id,after){
 const el=k=>$(id+k);if(!el('Stimp'))return;
 const show=()=>{const t=conditionsNow();
  el('Stimp').value=String(Math.round(t.stimp/STIMP_RANGE.step)*STIMP_RANGE.step);
  el('Greens').value=firmnessName(t.greenFirmness);el('Fairways').value=firmnessName(t.courseFirmness);
  if(el('Conditions'))el('Conditions').value=presetOf(t)||'custom';
  for(const k of ['Stimp','Greens','Fairways','Conditions'])el(k)?.dispatchEvent(new Event('paint'));};
 // A change that cannot be applied says why and puts the controls back, as
 // putting's does: a thrown error here would otherwise leave them lying.
 const set=turf=>{try{keepConditions(turf);save();updateAim();after?.();}catch(e){toast(e.message);}show();};
 const apply=()=>set({stimp:Number(el('Stimp').value),greenFirmness:el('Greens').value,courseFirmness:el('Fairways').value});
 for(const k of ['Stimp','Greens','Fairways'])el(k).onchange=apply;
 if(el('Conditions'))el('Conditions').onchange=()=>{const p=CONDITION_PRESETS[el('Conditions').value];
  if(p)set({stimp:p.stimp,greenFirmness:p.greenFirmness,courseFirmness:p.courseFirmness});else show();};
 show();
}
// Wires everything `formatFields` rendered. Returns the format note redraw so a
// caller that also owns the group list can refresh it when the group changes.
function wireFormatFields(){
 const modes=[...$('roundMode').options].map(o=>o.value);
 $('roundMode').value=modes.includes(round.mode)?round.mode:'stroke';
 const formatNote=()=>{const m=$('roundMode').value,o=$('roundOrder')?.value||round.playOrder;$('formatNote').textContent=FORMAT_NOTES[m]+' '+(m==='match'?ORDER_NOTES.match:ORDER_NOTES[o]||'');};
 $('roundPuttingMode').value=playerPutting().mode;
 // Applied as it is changed. A button here would have been a third place to
 // press Save for one setting, and both panels already have a primary action.
 const puttNote=()=>showPuttingFields('roundPutting',$('roundPuttingMode').value);
 const puttApply=()=>{try{puttingGuard();applyPutting(readPutting('roundPutting'));save();updateHUD();$('roundError').textContent='';}catch(e){$('roundError').textContent=e.message;toast(e.message);}};
 puttNote();$('roundPuttingMode').onchange=()=>{puttNote();puttApply();};
 for(const k of ['one','two','three','gimme'])$('roundPutting-'+k).onchange=puttApply;
 // Applied as it is changed, like putting: to the round being played and to
 // every round after it.
 $('roundOB').onchange=()=>{const v=$('roundOB').value;if(!OB_RULES[v])return;Round.defaultOutOfBounds=v;round.outOfBounds=v;saveRules();save();};
 // The order of play (play-order.js), the same way. Changed mid-hole, it
 // takes over from the next shot; whoever is up now keeps the turn.
 $('roundOrder').onchange=()=>{const v=$('roundOrder').value;if(!validPlayOrder(v))return;Round.defaultPlayOrder=v;round.playOrder=v;saveRules();save();formatNote();};
 // The computer golfers' two settings: kept for every round after.
 if($('roundCpuWatch'))$('roundCpuWatch').onchange=()=>{const v=$('roundCpuWatch').value;if(WATCH.some(([k])=>k===v)){cpuWatch=v;saveRules();}};
 if($('roundCaddie'))$('roundCaddie').onchange=()=>{const v=$('roundCaddie').value;if(['auto','on','off'].includes(v)){caddieMode=v;saveRules();showCaddie();}};
 // The lie rule for monitor shots, the same way: this round and every one after.
 // Swing Meter shots keep the lie either way -- on the meter it is part of the
 // swing, not an adjustment to a measurement.
 $('roundMonLie').onchange=()=>{const v=$('roundMonLie').value!=='off';Round.defaultMonitorLie=v;round.monitorLie=v;saveRules();save();updateHUD();};
 // The par 3 tees: kept for the next round only. Unlike the rules above it never changes the round
 // being played (its holes, pars and card were set at the first tee); mid-round it is disabled.
 if($('roundShortTees')&&!$('roundShortTees').disabled)$('roundShortTees').onchange=()=>{shortTeesPick=$('roundShortTees').value==='on';saveRules();};
 wireConditions('round');
 // The Weather group's two choices: kept for the next round, as the other
 // rules are; mid-round they are disabled, the round's own.
 if($('roundSeason')&&!$('roundSeason').disabled)$('roundSeason').onchange=()=>{const v=$('roundSeason').value;if(SEASONS.includes(v)){seasonPick=v;saveRules();}};
 if($('roundWind')&&!$('roundWind').disabled)$('roundWind').onchange=()=>{const v=$('roundWind').value;if(WIND_LEVELS.some(l=>l.id===v)){windPick=v;saveRules();}};
 // The course of the week's select carries This week's: its choice is the
 // week's own (`weekWeather`, not kept); any other is the player's.
 if($('roundWeather')&&!$('roundWeather').disabled)$('roundWeather').onchange=()=>{const sel=$('roundWeather'),v=sel.value,weekly=[...sel.options].some(o=>o.value==='forecast');
  if(weekly){if(['steady','changing','forecast'].includes(v))weekWeather=v;paintWeekAir();}else if(['steady','changing'].includes(v)){weatherPick=v;saveRules();}};
 $('roundMode').onchange=formatNote;formatNote();
 return formatNote;
}
// THE COURSE OF THE WEEK'S ROUND, for a group: stroke play, 18 holes, the
// week's key on the round so its best is kept. Throws on a group the round
// refuses, before anything is torn down.
// The main golfer's longest endless run, for Endless's step in Play.
function endlessBest(){
 const me=mainProfile(profiles),runs=(me?.rounds||[]).filter(r=>r.endless).map(r=>({r,t:roundTotals(r)})).filter(x=>x.t.played>0).sort((a,b)=>b.t.played-a.t.played||a.t.rel-b.t.rel);
 const top=runs[0];
 return top?{line:`${top.t.played} HOLE${top.t.played===1?'':'S'} · ${toParText(top.t.rel)}`,sub:profileWhen(top.r.started).toUpperCase()}:null;
}
// A FRIEND'S CHALLENGE, PLAY'S STEP (rival.js): paste a code, see what it
// holds -- their card, the course, the rules they played -- before the golfers.
// Every code pasted here is kept, newest first.
function friendStepHtml(){
 const list=listRivals(),pick=list.find(r=>r.id===rivalPick)||list[0]||null;rivalPick=pick?.id||'';
 const problem=pick?rivalProblem(pick,{version:GAME_VERSION}):'';
 return `<h3>The challenge</h3>`
  +`<div class="code-import fr-code"><label class="field">Paste a challenge code<textarea id="rivalPaste" rows="3" spellcheck="false" autocapitalize="off" placeholder="FWC1.…"></textarea></label>`
  +`<button class="secondary" id="rivalRead">Read the code</button><button class="secondary" id="rivalOpenFile">Open a challenge file</button><input id="rivalFile" type="file" accept=".txt,text/plain" hidden></div><p class="field-error" id="rivalError"></p>`
  +(list.length?`<div class="fr-list">${list.map(r=>`<button type="button" class="secondary fr-card${r.id===rivalPick?' on':''}" data-rival="${r.id}" aria-pressed="${r.id===rivalPick}"><strong>${escape(r.name)} · ${scoreText(sumScores(r.card))}</strong><small>${escape(r.course)} · ${r.holes} holes${r.day?` · ${escape(r.day)}`:''}</small></button>`).join('')}</div>`:'')
  +(pick?rivalDetail(pick,problem):`<ul class="fr-how"><li>After a stroke-play round, a friend can send their card as a code: the course, every score and every shot.</li><li>Paste it above to play the same course against them, their shots drawn on each hole.</li><li>You both need the same version of Fairway: this is ${escape(GAME_VERSION||'an unstamped build')}.</li></ul>`);
}
function wireFriendStep(){
 const take=code=>{try{const r=saveRival(code);rivalPick=r.id;lobbyKeep=true;lobbyStep=1;openPanel('round');toast(`${r.name}’s challenge: ${r.course}.`);}catch(e){$('rivalError').textContent=e.message;}};
 $('rivalRead').onclick=()=>take($('rivalPaste').value);
 $('rivalOpenFile').onclick=()=>$('rivalFile').click();
 $('rivalFile').onchange=async()=>{const f=$('rivalFile').files[0];if(!f)return;if(f.size>100000){$('rivalError').textContent='That file is too big to be a Fairway challenge.';return;}take(await f.text());};
 document.querySelectorAll('#drawerContent [data-rival]').forEach(b=>b.onclick=()=>{rivalPick=b.dataset.rival;lobbyKeep=true;lobbyStep=1;openPanel('round');});
}
// AN ENDLESS RUN FOR A GROUP: the goal (none or sudden death) and the
// landscape chosen on Play's Landscape step. Throws before anything goes.
async function startEndlessRun(base){
 if(flight){toast('Finish the current shot first.');return;}
 endlessGoal=$('endlessGoal')?.value||'';
 const group={...base,...(endlessGoal?{mode:'stroke',goal:endlessGoal}:{})};new Round({...group,endless:true});
 endlessSetup=false;closePanel();
 if(endlessGoal)goalSummary=null;
 // The player's Wind and Weather; Sudden death keeps Light and Settled
 // (PLACED: a goal with medals is the same test for everyone).
 await startEndless(group,endlessLandscape!=='any'?landscapeSeed(freshRunSeed(),endlessLandscape):undefined,endlessGoal?roundAir('endless'):playerAir('endless'));
 toast('Endless: hole out and the next one grows.');
}
// A FRIEND'S CHALLENGE FOR A GROUP: stroke play against their card.
async function startRivalRound(base){
 if(flight){toast('Finish the current shot first.');return;}
 const pick=listRivals().find(r=>r.id===rivalPick);
 if(!pick)throw Error('Paste the code your friend sent first.');
 const problem=rivalProblem(pick,{version:GAME_VERSION});if(problem)throw Error(problem);
 // A challenge on a built course: the same file, and the challenger's cups.
 if(pick.built&&!await builtStore.load(pick.built))throw Error('This challenge was played on a course built in the course builder, which is not on this device. Ask for its .fairway file and open it in Saved courses.');
 // The challenger's par 3 tees, if they played them (rival.js `rulesOf` `short`), so both play
 // the same holes.
 const group={...base,mode:'stroke',rival:pick.id,shortTees:pick.rules?.short===true,...(pick.built&&pick.pinSeed?{pinSeed:pick.pinSeed}:{})};new Round({...group,holes:pick.holes});
 rivalSetup=false;closePanel();
 // In the challenger's wind, strength and bearing (rival.js `rulesOf`; a code
 // without one, today's old 4 mph toward 65 degrees), and weather.
 await startRoundOn(pick.built?{...pick.settings,built:pick.built}:pick.settings,group,pick.course,roundAir('friend',{rules:pick.rules}));
 toast(`${pick.name}’s challenge: ${scoreText(sumScores(pick.card))} to beat.`);
}
// THE COURSE OF THE WEEK'S PAGE, Play's step after choosing it (UI/UX pass V2,
// the owner: "we lost the stats page for this when we collapsed it in"): the
// week's picture and name, earlier weeks with your score on each, and tiles --
// holes and par, length, your best this week and on any week, the XP on offer,
// the format and when the next course comes.
function weeklyBlocks(s,w,me,best,ever){
 const day=864e5,now=Date.now(),b=BIOMES[s.biome],plan=planCourse(s);
 const earlier=[1,2,3,4].map(i=>{const d=new Date(now-i*7*day),k=weekKey(d),bb=BIOMES[weeklyBiome(d)];
  // THE ONE BOARD, MARKED (C6; the owner: "each score marked calm or
  // weather"): one word, CALM or WEATHER (an old plain score is CALM), the
  // full words (the weather and the wind's level) in its title.
  const e=me?.weekly?.[k],mk=weeklyMarkWord(e),full=weeklyMarkWords(e);
  return `<div class="wk-week" data-week-ago="${i}"><span class="sx-pic wk-week-pic"></span><span class="wk-week-cap"><strong>WEEK ${isoWeek(d).week}</strong><small>${escape((bb?.name||'').toUpperCase())} · ${weeklyScore(e)??'—'}</small>${mk?`<small class="wk-mark${mk==='WEATHER'?' wx':''}" title="${escape(full)}">${mk}</small>`:''}</span></div>`;}).join('');
 const toMonday=((8-new Date(now).getDay())%7)||7,next=BIOMES[weeklyBiome(new Date(now+toMonday*day))];
 const tile=(k,v,sub='',hot=false)=>`<div class="wk-tile${hot?' hot':''}"><span>${k}</span><b>${v}</b>${sub?`<small>${sub}</small>`:''}</div>`;
 const bestMark=weeklyMarkWords(me?.weekly?.[weekKey()]);
 return `<div class="wk-hero"><span class="wk-tag">WEEK ${w.week} · ${escape((b?.name||s.biome).toUpperCase())}</span><strong>${escape(suggestCourseName(s).toUpperCase())}</strong></div>`
  +weekForecastBlock(s)
  +`<div class="wk-earlier"><h4>EARLIER WEEKS</h4><div class="wk-weeks">${earlier}</div></div>`
  +`<div class="wk-facts">`+tile('HOLES',`${plan.holes.length} · PAR ${plan.par}`)+tile('LENGTH',`${Math.round(plan.yards).toLocaleString()} YDS`)+tile('BEST THIS WEEK',best??'—',bestMark?escape(bestMark.toUpperCase()):'')+tile('BEST ON ANY WEEK',ever??'—')+tile('FIRST FINISH',best!=null?'DONE \u2713':`+${WEEKLY_XP.first} XP`)+tile('BEAT YOUR BEST',`+${WEEKLY_XP.best} XP`)+tile('FORMAT','STROKE PLAY')+tile('NEXT COURSE',escape((next?.name||'').toUpperCase()),`IN ${toMonday} DAY${toMonday===1?'':'S'}`,true)+`</div>`;
}
// THE WEEK'S FORECAST (C6, build step 7): the week's own sky and wind (its
// seed, its strength `weekStrength`, its bearing `weekWindDirection`), and the
// choice to play it or play it settled (Settled first, PLACED; the Rules
// step's Weather picker shows the same choice).
function weekForecastBlock(s){
 const strength=windLevel(weekStrength(s.seed));
 const fw=forecastWords(forecastOf({seed:s.seed,weather:'forecast',holes:18,base:{wind:strength.mph,windDirection:weekWindDirection(s.seed)}}));
 const on=weekWeather==='forecast';
 return `<div class="wk-forecast"><b>THIS WEEK’S WEATHER</b><span>${escape(fw.text)}</span><button type="button" data-week-air="forecast" aria-pressed="${on}">PLAY IT</button><button type="button" data-week-air="steady" aria-pressed="${!on}">OR PLAY IT SETTLED</button></div>`;
}
// The week page's two buttons and the Rules step's Weather picker agree.
function paintWeekAir(){
 for(const b of document.querySelectorAll('#drawer [data-week-air]'))b.setAttribute('aria-pressed',String(b.dataset.weekAir===weekWeather||(b.dataset.weekAir==='steady'&&weekWeather!=='forecast')));
 const sel=$('roundWeather');if(sel&&!sel.disabled&&[...sel.options].some(o=>o.value==='forecast')&&sel.value!==weekWeather){sel.value=weekWeather;sel.dispatchEvent(new Event('paint'));}
}
// Fills a section with the week's page and queues its pictures.
function weeklyPage(sec){
 const me=mainProfile(profiles),day=864e5;
 sec.innerHTML=weeklyBlocks(weeklySettings(),isoWeek(),me,weeklyScore(me?.weekly?.[weekKey()]),bestEverWeekly(me));
 for(const b of sec.querySelectorAll('[data-week-air]'))b.onclick=()=>{weekWeather=b.dataset.weekAir==='forecast'?'forecast':'steady';paintWeekAir();};
 const hero=sec.querySelector('.wk-hero');
 if(hero)cardPictures([{el:hero,settings:weeklySettings()},...[...sec.querySelectorAll('[data-week-ago] .wk-week-pic')].map(el=>({el,settings:weeklySettings(new Date(Date.now()-Number(el.closest('[data-week-ago]').dataset.weekAgo)*7*day))}))],720,360);
 return sec;
}
// A seat as a summary names it: the golfer's mark, name and tee.
function seatLine(seat){
 // An online guest's seat has no picker, only their name (seen as "GOLFER"
 // on Play's last step, 20 November 2026).
 const who=seat.querySelector('select[id^=who]'),typed=seat.querySelector('input[id^=name]'),guest=seat.querySelector('.online-seat-name')?.textContent,name=(guest||typed?.value||who?.options[who.selectedIndex]?.textContent||'Golfer').trim(),tee=challengeSetup?'':seat.querySelector('.seat-tee[aria-pressed=true]')?.dataset.seatTee||'';
 return `${seat.querySelector('.player-mark')?.innerHTML||''}<strong>${escape(name.toUpperCase())}</strong><small>${escape(tee.toUpperCase())}</small>`;
}
async function startWeeklyRound(base){
 if(flight){toast('Finish the current shot first.');return;}
 const s=weeklySettings(),w=isoWeek();
 const group={...base,mode:'stroke',weekly:weekKey()};new Round({...group,holes:18});
 weeklySetup=false;closePanel();
 const name=`${suggestCourseName(s)} · Week ${w.week}`;
 // One bearing for everyone this week, from the week's seed (PLACED); This
 // week's weather brings the week's strength, Settled or Changing the
 // player's own level.
 await startRoundOn(s,group,name,playerAir('weekly',{weekSeed:s.seed}));
 toast(`The course of the week: ${name}.`);
}
function openRangePanel(){rangeSetup=true;rangeSetupStep=0;openPanel('round');}
// ONE PLAY FOR EVERY MODE (UI/UX pass, 21 October 2026; game types in V2):
// Endless, the course of the week, a saved course, a friend's challenge and
// Surprise me are game types chosen on Play's first step (lobbyGame), each
// with its own step after it.
function openPlayOn(kind,step=0){lobbyGame=kind;if(kind!=='saved')lobbyCourse=kind;lobbyKeep=false;panel=null;closePanel();lobbyStep=step;lobbyOpenStep=step;openPanel('round');}
function openEndlessPanel(){openPlayOn('endless',1);}
// A friend's challenge (rival.js), opened on the code it names, or the newest.
function openFriendSetup(id=''){if(id)rivalPick=id;openPlayOn('friend',1);}
// The map's pan and zoom, and the one place that redraws it outside the frame
// loop. Stored on the canvas so every drawMap call site inherits it -- which is
// what makes this work identically in play, free flight, the studio and the
// menu backdrop without four copies of the state.
const mapNav=()=>($('map').mapNav ??= {...MAP_NAV_NONE});
const resetMapNav=()=>{const c=$('map');if(c)c.mapNav={...MAP_NAV_NONE};};
function redrawMap(){
 if(!course||!$('map'))return;
 // During a flight the map is framed on where the shot was STRUCK, not where
 // the round says the ball is: `round.takeShot` has already moved on by then,
 // and the frame is fitted around that position, so the map would reframe
 // itself mid-flight.
 drawMap($('map'),flight?.replay?view.course:course,flight?flight.origin:round.position,
  round.candidates,['free','overview'].includes(view.config.mode),view.camera.position,
  flight||dropState||computerUp()?null:aimPoint,view.elapsed,!!round?.shortTees);
 drawFlightOnMap();
}
// THE BALL IN FLIGHT, ON THE MAP: the line it has drawn so far and where it is
// now, over whatever the map drew. The owner's ask, 26 September -- the map is
// the one panel that stays while a ball is up, so it should be following it.
function drawFlightOnMap(){
 const c=$('map'),m=c?.mapTransform;if(!m||!flight||!flight.at)return;
 const hole=flight.replay?view.course:course;
 const at=q=>mapPoint(m,m.full?hole.toWorld({x:q.x,z:q.z}):q);
 const pts=flight.result.points.slice(0,flight.index+1).concat([flight.at]);
 const ctx=c.getContext('2d'),r=Math.max(1,c.width/(c.clientWidth||c.width));
 ctx.save();
 ctx.strokeStyle='#fff1ac';ctx.lineWidth=2.5*r;ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();pts.forEach((q,i)=>{const [x,y]=at(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
 const [bx,by]=at(flight.at);
 ctx.fillStyle='#fff';ctx.strokeStyle='#31503c';ctx.lineWidth=1.5*r;
 ctx.beginPath();ctx.arc(bx,by,4.5*r,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.restore();
}
// Pointer position in the canvas's own pixels. The canvas is drawn at twice its
// CSS size, so the two frames are NOT interchangeable and mixing them puts a
// click at half the distance from the centre that it should be.
// THE WIND ARROW READS AGAINST WHAT YOU ARE LOOKING AT. It used to be turned
// by the wind bearing alone, so it pointed the same way whichever direction
// you faced -- which is a weather report, not an aid. Straight up means the
// wind is going away from you, right means it crosses left to right. The tilt
// that makes it read as lying on the ground is CSS; this only supplies the
// bearing.
//
// CAMERA MINUS WIND, NOT WIND MINUS CAMERA, and the order is the whole bug.
// Both bearings are `atan2(x, z)`, so they agree with each other -- but that
// convention runs COUNTER-CLOCKWISE on screen, because looking along +z puts
// local +x on the left (the same fact `mapPoint` is built on). CSS `rotate` is
// clockwise. Subtracting the other way round mirrored the arrow, so turning
// the camera swung it the wrong way and it read as following the camera
// rather than holding still against the world.
//
// Check it against a case with a known answer: wind straight downrange and the
// camera looking downrange must give zero, and both orders do -- which is why
// this looked right until the camera moved.
// WHAT IS ACTUALLY CLEAR ON SCREEN, for clamping the hole marker. Measured
// rather than assumed, because the panels are draggable and resizable -- a
// table of constants would be wrong the moment anyone moved one. Re-measured
// twice a second rather than per frame: `getBoundingClientRect` forces layout,
// and a panel that has just been dragged can wait 500 ms to be noticed.
// The hole card's box on the scene, for the pin's marker to keep under: on an
// upright phone the card spans the middle of the top, and a far pin seen from
// a long hole's tee sits under it (the phone's bar, 29 October 2026). Read
// twice a second, as hudInsets is.
let holeCardAt=-1e9,holeCardBox=null;
function holeCardRect(now){
 if(now-holeCardAt<500)return holeCardBox;
 holeCardAt=now;
 const el=$('rhHole'),scene=$('scene');
 if(!el||!scene||!el.offsetParent)return holeCardBox=null;
 const r=el.getBoundingClientRect(),s=scene.getBoundingClientRect();
 return holeCardBox=r.width?{left:r.left-s.left,right:r.right-s.left,bottom:r.bottom-s.top}:null;
}
let hudInsetsAt=-1e9,hudInsetsCache={top:70,right:30,bottom:30,left:30};
function hudInsets(now){
 if(now-hudInsetsAt<500)return hudInsetsCache;
 hudInsetsAt=now;
 const scene=$('scene');if(!scene)return hudInsetsCache;
 const sr=scene.getBoundingClientRect(),ins={top:70,right:30,bottom:30,left:30},gap=14;
 const showing=el=>el&&!el.hidden&&el.offsetParent&&el.getBoundingClientRect().width>0;
 // A PANEL THAT RUNS MOST OF THE HEIGHT is kept to one SIDE of; a panel
 // along the bottom is kept ABOVE. A laptop has the first kind -- the shot
 // panel down the left, the camera strip and map down the right -- and a
 // phone the second, the panel, map and aim pad all at the foot. Treating the
 // phone's panel as a side panel pushed the markers into a sliver between it
 // and the map, and the cap below then let them sit on top of it anyway.
 for(const el of [...document.querySelectorAll('.bottom-area,.monitor-panel,.minimap,.aim-pad')]){
  if(!showing(el))continue;
  const r=el.getBoundingClientRect();
  if(r.height>sr.height*.6){
   if(r.left-sr.left<sr.width/2)ins.left=Math.max(ins.left,r.right-sr.left+gap);
   else ins.right=Math.max(ins.right,sr.right-r.left+gap);
  }else if(r.top-sr.top>sr.height/3)ins.bottom=Math.max(ins.bottom,sr.bottom-r.top+gap);
 }
 // A marker squeezed into nothing is worse than one overlapping a panel, so
 // never give up more than a third of the screen to a side, or half of it to
 // the foot.
 ins.bottom=Math.min(ins.bottom,sr.height/2);
 ins.right=Math.min(ins.right,sr.width/3);
 ins.left=Math.min(ins.left,sr.width/3);
 // Measured in screen pixels; the markers are placed in the app's own, which
 // the Text size zoom makes `zoom` screen pixels each (ui-scale.js).
 const z=uiZoom();if(z!==1){ins.top/=z;ins.right/=z;ins.bottom/=z;ins.left/=z;}
 hudInsetsCache=ins;
 return ins;
}
// The wind's bearing on screen, for the round screen's wind chip. `arrowWind`:
// the compass bearing it last drew, for the lab (smoke `weather-wind`).
var arrowWind=null;
function setWindArrow(){
 const hud=$('roundHud');if(!hud)return;
 // The stroke about to be played's (windFor: `settings` itself when steady).
 const wind=arrowWind=windFor().windDirection||0;
 let bearing=-wind;
 try{bearing=view.cameraHeading()-wind;}catch{}
 // On the arrows themselves, the only things that read it: set on the whole
 // round screen, every frame, it had the browser restyle every piece of it.
 const v=bearing.toFixed(1)+'deg';
 for(const s of hud.querySelectorAll('.rh-sub'))setStyle(s,'--wind',v);
}
function mapPixels(e){
 const c=$('map'),r=c.getBoundingClientRect();
 return {x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};
}
// BACK OUT OF A SHEET: Esc and the sheet's own "Esc Back" button, which must
// do the same thing. A step sheet steps back first (ui-steps.js escapeStep,
// the owner, 22 October 2026); only its first step closes it.
function panelBack(){
 if(panel==='monitor'&&monitorReturn){const back=monitorReturn;monitorReturn=null;gameAudio?.ui?.('back');back();return;}
 // The sheet on show: a screen moved out of the way can keep its root in the
 // drawer, hidden, and must not be stepped behind the one in front.
 const sheet=[...$('drawer').querySelectorAll('.sx-root')].find(r=>r.getClientRects().length)?.stepSheet;
 if(sheet?.back()){gameAudio?.ui?.('back');return;}
 closePanel();
}
function closePanel(){if((rangeSetup||endlessSetup||weeklySetup||challengeSetup||rivalSetup)&&panel==='round'){rangeSetup=false;endlessSetup=false;weeklySetup=false;challengeSetup=false;rivalSetup=false;if(appMode==='menu')openMenu();}if(studioSetup&&panel==='course'){studioSetup=false;if(appMode==='menu')openMenu();}panel=null;if(lobbyBiome){lobbyBiome=null;applyHudPalette();}syncMenuOverlay();$('drawer').hidden=true;$('drawerBackdrop').hidden=true;setPanelFocus(false);syncNav();updateStudioState();returnMenuFocus();}
// BACK ON THE MAIN MENU, THE CURSOR IS WHERE IT WAS (the 1.0 polish, the
// controller check; main alike): a sheet closed by B, Esc or Back left the
// focus on a button inside the hidden sheet, so the next d-pad press started
// from nowhere and landed on Course studio. The tile that opened the sheet
// takes it back, else the first tile.
let menuOpener=null;
$('mainMenu')?.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b)menuOpener=b;},true);
function returnMenuFocus(){
 const m=$('mainMenu');if(!m||m.hidden||m.contains(document.activeElement))return;
 const b=menuOpener?.isConnected&&!menuOpener.hidden&&menuOpener.offsetParent?menuOpener:m.querySelector('.menu-tile:not([hidden])');
 b?.focus({preventScroll:true});
}
// How long the camera stays where the shot was struck before it goes after the
// ball. Long enough to see it leave and the line start to form, short enough not
// to feel like a pause. Putts are excluded: one is over before the hold would be.
// How long the camera stays with the player before it goes after the ball.
// Long enough to see the strike and the ball leave, rather than cutting away
// mid-swing. A PUTT waits not at all -- it is over in a couple of seconds and
// the roll is the whole event -- and that exemption lives at the call site.
// Flight plays at REAL TIME.
//
// It used to advance at 1.7x, with no comment and no reason recorded. That took
// a 7-iron's 6.6 s of hang time down to 3.9 s on screen, and a driver's 7.5 to
// 4.4 -- which is why shots did not look like shots. The physics was never
// wrong; it was being played back on fast-forward.
//
// Only the trajectory clock carried it. Both hold timers count real seconds and
// always did, so the camera hold and the settle pause are unaffected.
const FLIGHT_PLAYBACK=1;
// THE TRACER COMES OUT OF THE BACK OF THE BALL (the owner, 16 November 2026:
// "The ball tracer should go back to coming out of the back of the ball").
// From 6 October it ran 0.15 s behind -- about ten metres behind a driver --
// so the line would not sit on the ball; the renderer already stops it a
// ball's radius short (`trimToBall`), which keeps the ball clear without the
// gap. Kept as a number in case a lag is wanted again.
//
// A PUTT DRAWS NONE as it rolls (the same day: "During putting don't show the
// tracer, but make sure it still shows after holing out"): its line is still
// kept for the hole's summary, which draws every shot once the hole is done.
const TRACER_LAG=0;
// The flight's path up to time `t`, ending on the exact point the ball was at
// then; nothing before the first point. Walks back from the frame's current
// sample rather than forward from the tee: a long flight has thousands.
function trailUpTo(pts,t,from){
 if(!(t>0))return [];
 let i=Math.min(from,pts.length-1);
 while(i>0&&pts[i].t>t)i--;
 const a=pts[i],b=pts[i+1];
 if(!b||b.t<=a.t)return pts.slice(0,i+1);
 const f=clamp((t-a.t)/(b.t-a.t),0,1);
 return pts.slice(0,i+1).concat([{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f,t}]);
}
const CAMERA_HOLD=1.5;
// The television plan for a shot (tv-camera.js), made the moment it is struck:
// when to cut and where the landing camera stands. A putt has none.
function shotCameraPlan(result,hole){
 if(!result||result.puttStroke||!view?.world||!hole)return null;
 try{return planShotCamera({points:result.points,hang:result.hang,carry:result.carry,toWorld:q=>hole.toWorld(q),groundAt:(x,z)=>view.world.height(x,z),trees:view.world.trees});}
 catch(e){console.warn('shot camera plan failed',e);return null;}
}
// Slow motion. Scales how fast the recorded flight is played back, not the
// physics: the path is already computed at 240 Hz, so slowing it down samples
// the same trajectory more finely rather than coarsening it. The camera's hold
// before it chases scales with it, because that is presentation timing tied to
// the shot; the hold once the ball has STOPPED does not, because three seconds
// to look at a final lie is three seconds however slowly it got there.
let timeScale=1;
// A normal round can read par straight off the course it is being played on. An
// endless run cannot: every landscape is discarded as the next one grows, so the
// pars it recorded hole by hole are the only record left.
const roundPars=()=>round.endless?round.pars.map(p=>p??0):(world?.holes||[]).map(holePar);
// Scramble scores are kept per team, so the team's card is the one that counts.
function toPar(index=round.active){
 const pars=roundPars();
 if(!pars.length)return {rel:0,played:0};
 const card=round.mode==='scramble'?round.teamCards[round.players[index]?.team]:round.cards[index];
 return relativeToPar(card,pars);
}
// THE SCORES LIVE IN THE TOP BAR, one chip per golfer: their colour and
// initial, their name, where they stand, and a note -- the shot they are on,
// or that they are in. The one who is up is lit. They replace the course
// card's single player row, which showed only whoever was up, and the
// Scorecard chip, which they also are: a tap on any of them opens the card.
// On a practice ground there is no par, so a chip counts shots instead, and
// a tap picks who is hitting -- a second tap on whoever is up opens their
// shot list, which is what the old player row did.
// A golfer's level, as a small badge beside their name (Phase 4; the badges'
// own looks come with the rewards).
const levelBadge=prof=>{if(!prof)return '';const lv=levelOf(prof.xp).level,f=FRAMES[highestBadge(lv)];
 return `<i class="level-badge" title="Level ${lv} · ${escape(badgeName(lv))}" style="background:linear-gradient(135deg,${f.from},${f.to});color:${f.ink}">${lv}</i>`;};
const chipLevel=p=>rangeMode?'':levelBadge(profileOf(p));
// THE GOLFER'S CIRCLE (the owner, 15 October 2026): their ball in their frame,
// their level on top of it, and their seat colour as a dot on its edge -- the
// colour still ties the chip to their scorecard row. A golfer
// with no profile keeps the plain coloured initial.
function golferMark(i){
 const p=round.players[i],prof=profileOf(p);
 if(!prof)return `<span class="chip-dot" style="background:${playerColour(i)};color:${PLAYER_INK}">${escape(p?.name?.[0]?.toUpperCase()||'P')}</span>`;
 const l=looksOf(prof);
 return `<span class="chip-ball" title="Level ${l.level} · ${escape(badgeName(l.level))}">${framedPicture(l.ball,l.frame,'chip')}<i class="chip-level">${l.level}</i><i class="chip-seat" style="background:${playerColour(i)}"></i></span>`;
}
// THE TURN FLASH (the owner, 15 October 2026): who is up, in the middle of the
// screen, with what their chip in the top bar says -- their circle, name,
// score against par and which shot. In a group, every time the turn passes;
// playing alone, at the start of each hole (a flash before every shot of a
// solo round would only be in the way -- PLACED). Not on the range, behind the
// menu, or while a team chooses its ball or a golfer their relief.
let lastTurn='';
function flashTurn(tries=0){
 // Not in a challenge either: its bar under the hole says whose ball it is (UI/UX pass V2).
 const el=$('turnFlash');if(!el||menuBackdrop||rangeMode||challenge)return;
 // Not over a hole's introduction: its end flashes the turn (afterIntro). Nor
 // over the Flyover (stopTour flashes it: 16 December 2026, the card sat over
 // the first seconds of the sweep).
 if(intro.busy()||tour)return;
 // A round's first turn is set up behind the loading screen: wait for it to
 // go (up to about 15 s) rather than flash where nobody can see.
 if(appMode!=='play'||$('generating')?.hidden===false){if(tries<50)setTimeout(()=>flashTurn(tries+1),300);return;}
 if(round.holeComplete||round.scrambleSelection||round.relief)return;
 // The same golfer playing on (after a drop, a replay, or honours giving
 // them the next shot too) is not a new turn.
 const i=round.active,key=round.players.length>1?`${round.uid}:${round.hole}:${i}`:`${round.uid}:${round.hole}`;
 if(key===lastTurn)return;
 // After someone holes out, the turn passes while their hole-out banner (or a
 // level-up) is still up: wait for it, then name who is up -- the two used to
 // sit on top of each other (smoke, 15 October 2026).
 if((!$('holeOut')?.hidden&&!$('holeOut').classList.contains('leaving'))||!$('levelUp')?.hidden){if(tries<50)setTimeout(()=>flashTurn(tries+1),150);return;}
 lastTurn=key;turnFlashHole=`${round.uid}:${round.hole}`;
 const p=round.player,{rel,played}=toPar(i),score=played?parText(rel):'E',tint=parTint(rel,played);
 const shot=round.mode==='scramble'?round.stroke:(round.strokes?.[i]||0)+1;
 el.innerHTML=`<small>${round.players.length>1?'UP NOW':`HOLE ${round.hole+1}`}</small><div class="turn-flash-row">${golferMark(i)}<strong>${escape(p.name)}</strong>${`<b${tint?` style="background:${tint}"`:''}>${escape(score)}</b>`}<span>Shot ${scoreText(shot)}</span></div>`;
 el.hidden=true;void el.offsetWidth;el.hidden=false;
 clearTimeout(flashTurn.timer);flashTurn.timer=setTimeout(()=>{el.hidden=true;},1900);
}
function drawScoreChips(){
 const host=$('scoreChips');if(!host)return;
 const others=round.players.length-1;
 // In skins each chip also says how many skins its golfer has won.
 const k=round.mode==='skins'&&!rangeMode?skins(round.cards,decidedHoles(round)):null;
 host.innerHTML=round.players.map((p,i)=>{
  const up=i===round.active;
  let score,note,tint='';
  if(rangeMode){
   score=up?`Shot ${practiceShots+1}`:'';
   note='';
  }else{
   const {rel,played}=toPar(i);
   score=played?parText(rel):'E';
   // Tinted as the old live score was: progressively red over par, green under.
   tint=parTint(rel,played);
   note=round.done?.[i]?'In':round.strokes?.[i]>0?`Shot ${round.strokes[i]+1}`:'';
   if(up&&round.mode==='scramble'&&!round.holeComplete)note=`Shot ${scoreText(round.stroke)}`;
   if(k)note=[skinsText(k.won[i]),note].filter(Boolean).join(' · ');
  }
  const label=rangeMode?(up?`${p.name}, hitting. Open ${p.name}'s shots`:`Hand the mat to ${p.name}`)
   :`${p.name}, ${score==='E'?'even par':score}. Open the scorecard`;
  return `<button class="score-chip${up?' up':''}" data-player="${i}" aria-label="${escape(label)}">`
   +golferMark(i)
   +`<span class="chip-name">${escape(p.name)}</span>${score?`<b${tint?` style="background:${tint}"`:''}>${escape(score)}</b>`:''}${note?`<small>${escape(note)}</small>`:''}`
   +(up&&others>0?`<span class="chip-more">+${others}</span>`:'')+`</button>`;
 }).join('');
}
// THE 1.0 ROUND SCREEN (phase 1 of the 1.0 interface, 17 October 2026;
// PROJECT_HANDOFF *The 1.0 round screen*). round-hud.js says what each piece
// says, round-hud.css where it sits. The stylesheet decides where it is on --
// in play, and not on a phone, which keeps today's screen until phase 5 -- and
// says so with --hud1 on #world; `hud1` is that answer, read once per HUD
// update rather than every frame.
let hud1=false,hudBiome='';
// THE SHOT NUMBERS ON THE ROUND SCREEN (phase 2; shot-display.js): a card that
// pops up where the ball came to rest and fades, or tiles that stay -- the
// course's way and the range's, unless the player chose (the Esc list). Tab
// shows every number, as tiles, until pressed again.
// WHEN THE CARD IS UP (the owner, 18 October 2026): from the moment the ball
// comes to rest (as the camera pulls back to show the shot's line) until the
// camera goes to the next shot, fading as it goes -- it had stayed six seconds
// into the next address and sat on the meter. A skipped shot never rests on screen, so its card shows as the
// next shot is set up and fades as before.
let allNumbers=false,shotChoice=loadChoice(),shotCard=null;
// THE CARD POINTS AT THE APEX, AND FADES AS THE CAMERA COMES BACK (the owner,
// 18 October 2026): it comes up as the camera pulls back to show the whole
// shot line, an arrow from its edge to the line's highest point, and when the
// camera flies in to the next shot it fades rather than vanishing. It sits
// ABOVE the point, the arrow down to it (below only where the top of the
// screen leaves no room). A shot whose line is never shown (skipped, or the
// review camera off) points at where the ball came to rest. Beside the total,
// a second big number: what is left to the pin -- feet inside 10 m, as the
// flag marker counts (PLACED), and IN THE HOLE once it drops; not on the range.
function nextShotCard(){if(shotCard?.resting){if(!shotCard.fadeAt)shotCard.fadeAt=performance.now();}else showShotCard(cardRecord());}
// The highest point of a shot's flight, in the hole's own coordinates.
function apexOf(points){let top=null;for(const p of points||[])if(!top||p.y>top.y)top=p;return top?{x:top.x,y:top.y,z:top.z}:null;}
// The yards left to the pin from where the ball finished, as the card's second big number.
function toPinBig(record){
 if(rangeMode||!record?.result?.end||!course?.pin)return '';
 if(record.result.holed)return '<div class="rh-sc-big pin"><b>IN</b><span>THE HOLE</span></div>';
 const m=Math.hypot(record.result.end.x-course.pin.x,record.result.end.z-course.pin.z),feet=m<10;
 return `<div class="rh-sc-big pin"><b>${feet?(m/.3048).toFixed(0):Math.round(m/YARD)}</b><span>${feet?'FT':'YDS'} TO PIN</span></div>`;
}
function showShotCard(record,resting=false,point=null){
 const el=$('shotCard');if(!el)return;
 const d=shotDisplay({range:rangeMode,choice:shotChoice,putt:!!record?.putting,all:allNumbers});
 if(!hud1||!record||d.kind!=='card'){hideShotCard();return;}
 const cells=shotGrid(record,{fields:[CARD_MAIN,...CARD_ROW],columns:0}).cells,main=cells[0],row=cells.slice(1);
 const end=record.result?.end;if(!end||!main)return;
 el.innerHTML=`<div class="rh-sc-tab"><span>${escape(cardTab(record.player,record.club))}</span></div>`
  +`<div class="rh-sc-body"><div class="rh-sc-main"><div class="rh-sc-big"><b>${escape(main.value)}</b><span>${/ft/i.test(main.unit||'')?'FT':'YDS'} TOTAL</span></div>${toPinBig(record)}</div>`
  +`<div class="rh-sc-row">${row.map(r=>`<div><b>${escape(r.value)}${r.unit?`<small>${escape(r.unit)}</small>`:''}</b><span>${escape(r.label.toUpperCase())}</span></div>`).join('')}</div></div>`
  +'<div class="rh-sc-hint"><kbd>TAB</kbd>ALL NUMBERS</div><i class="rh-sc-ptr" aria-hidden="true"></i>';
 shotCard={at:performance.now(),point:point||{x:end.x,y:course.height(end.x,end.z)+1,z:end.z},hole:round.hole,resting,fadeAt:0};
 el.style.opacity='1';el.hidden=false;
}
function hideShotCard(){shotCard=null;const el=$('shotCard');if(el)el.hidden=true;}
// Every frame while it is up: where the ball is on screen, and how faded.
function placeShotCard(now){
 if(!shotCard)return;
 const el=$('shotCard');
 if(!hud1||(flight&&!flight.reviewing)||swing||round.hole!==shotCard.hole){hideShotCard();return;}
 const p=shotCard.fadeAt?(now-shotCard.fadeAt>=CARD_FADE_MS?{phase:'gone',fade:1}:{phase:'fading',fade:(now-shotCard.fadeAt)/CARD_FADE_MS})
  :shotCard.resting?{phase:'shown',fade:0}:cardPhase(shotCard.at,now);
 if(p.phase==='gone'){hideShotCard();return;}
 const q=view.project(shotCard.point);
 if(!q.visible){el.style.visibility='hidden';return;}
 // Above the point, centred on it (the stylesheet hangs the card's foot a gap
 // above `top`); below it only where the top of the screen leaves no room.
 // Kept inside the screen and clear of the map and tool column on the right.
 const w=$('world'),wr=w.getBoundingClientRect();
 const s=(el.getBoundingClientRect().width/(el.offsetWidth||1))||1,cw=el.offsetWidth*s,ch=el.offsetHeight*s;
 const mapLeft=Math.min(w.clientWidth,(document.querySelector('#world .minimap')?.getBoundingClientRect().left??wr.right)-wr.left);
 const below=q.y-ch-50*s<8;el.classList.toggle('below',below);
 el.style.left=Math.max(cw/2+8,Math.min(q.x,mapLeft-cw/2-8))+'px';el.style.top=q.y+'px';
 const r=el.getBoundingClientRect(),body=el.querySelector('.rh-sc-body')?.getBoundingClientRect()||r;
 // The arrow: from the card's near edge, under (or over) the point as far as
 // the card reaches, to the point -- drawn inside the scaled card, so lengths
 // are divided back.
 const ex=Math.max(body.left+24*s,Math.min(q.x+wr.left,body.right-24*s))-wr.left,ey=(below?r.top:body.bottom)-wr.top,vx=q.x-ex,vy=q.y-ey;
 el.style.setProperty('--px',((ex-(r.left-wr.left))/s).toFixed(1)+'px');
 el.style.setProperty('--py',((ey-(r.top-wr.top))/s).toFixed(1)+'px');
 el.style.setProperty('--pl',(Math.hypot(vx,vy)/s).toFixed(1)+'px');
 el.style.setProperty('--pa',(Math.atan2(vy,vx)*180/Math.PI).toFixed(1)+'deg');
 el.style.visibility='visible';
 el.style.opacity=String(1-p.fade);
}
function cycleShotChoice(){
 shotChoice=saveChoice(CHOICES[(CHOICES.indexOf(shotChoice)+1)%CHOICES.length]);
 drawRoundHud();toast(`Shot numbers: ${CHOICE_NAMES[shotChoice]}.`);
}
const hudOn=()=>getComputedStyle($('world')).getPropertyValue('--hud1').trim()==='1';
// The course's colours, on #app so the pause list (the top bar) wears them too.
// The lobby wears the course being chosen (`lobbyBiome`, while it is open).
function applyHudPalette(screen=(panel==='round'||panel==='course')&&lobbyBiome?'lobby':appMode==='play'?(rangeMode?'range':'round'):appMode==='studio'?'studio':'menu'){
 const p=screenPalette({screen,course:{biome:course?.bio?.key},chosen:{biome:screen==='lobby'?lobbyBiome:settings?.biome}});
 if(p.biome===hudBiome)return;hudBiome=p.biome;
 for(const [k,v] of Object.entries(paletteVars(p)))document.documentElement.style.setProperty(k,v);
}
// The pieces' size: the 1280 canvas's scale inside #app (round-hud.js hudScale).
// --sheet-z is the same size for what sits outside #app and its Text size zoom
// (the sheets): the round screen's scale times the Text size, at the compact
// size (round-hud.js COMPACT) -- but on a desk screen never below the sheets'
// floor (round-hud.js sheetScale, the 1.0 polish: at 1280 x 720 the compact
// scale drew the menus' labels under 10 px).
function applyHudScale(){const t=currentTextSize()/100,z=compactScale(innerWidth,innerHeight,t);$('app').style.setProperty('--hud-z',String(Math.round(z*1e4)/1e4));document.documentElement.style.setProperty('--sheet-z',String(Math.round(sheetScale(innerWidth,innerHeight,t)*1e4)/1e4));
 // THE MAIN MENU: the round screen's scale (which the Text size barely moves)
 // raised to the sheets' floor -- not the sheets' scale, which multiplies by
 // the Text size and at 150% on 1080p laid the week's card over the tiles
 // (the 1.0 polish, the final audit).
 // Inside #app, which the Text size zooms itself (--ui-zoom), so the floor is
 // divided by that zoom: drawn, the menu is the larger of the round's size and
 // the floor (at 200% on 1440p it had come out twice main's size).
 $('app').style.setProperty('--menu-z',String(Math.round(Math.max(z,sheetScale(innerWidth,innerHeight,1)/(uiZoom()||1))*1e4)/1e4));}
const WIND_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M6 11l6-6 6 6"/></svg>';
const setHtml=(el,html)=>{if(el&&el.dataset.html!==html){el.dataset.html=html;el.innerHTML=html;}};
// WRITTEN ONLY WHEN IT CHANGES (the frame-rate goal, 22 October 2026). The
// frame loop set these every frame, mostly to what they already were, and a
// write to the page -- even of the same value -- has the browser work its
// styles out again: two or three times a frame, 1.7 ms of every Ultra frame on
// this machine, and the canvas-size reads in the renderer then paid for it
// inside the frame (RESEARCH.md, *Frame time on Ultra*). Use these in the
// frame loop, never a bare write.
const setText=(el,text)=>{if(el&&el.textContent!==text)el.textContent=text;};
const setHidden=(el,hidden)=>{if(el&&el.hidden!==hidden)el.hidden=hidden;};
const setClass=(el,name,on)=>{if(el&&el.classList.contains(name)!==!!on)el.classList.toggle(name,!!on);};
const setStyle=(el,prop,value)=>{if(el&&el.style.getPropertyValue(prop)!==value)el.style.setProperty(prop,value);};
function drawRoundHud(){
 hud1=hudOn();
 if(!course||!round)return;
 applyHudPalette();
 if(!hud1)return;
 const c=clubs[$('club').value],putt=c?.code==='PT'||!!ballOnGreen;
 // The hole slab.
 const s=rangeMode?holeSlab({range:true,yards:distance()/YARD,green:rangeGreenLabel(activeGreen(course))})
  :holeSlab({hole:round.hole,par:holePar(course),yards:teeOn(playTees(course),round.teeOf(round.active))?.yards??course.routeLength/YARD,course:playingCourseName(),pin:pinBandFor(round.hole)});
 setHtml($('rhHole'),`<div class="rh-n"><span>${escape(s.number)}</span></div><div class="rh-f"><div><div class="rh-a" title="${escape(s.name)}">${escape(s.name)}${s.pin?`<i>${escape(s.pin)}</i>`:''}</div><div class="rh-b">${escape(s.line[0])}<i>/</i>${escape(s.line[1])}</div></div></div>`);
 // The big map's header: the hole's line, the aim and the pin (frame c-bigmap).
 setHtml($('mapFacts'),aimViewOpen?escape([...s.line,!flight&&aimPoint?`AIM ${Math.round(aimRange/YARD)}`:'',`PIN ${Math.round(distance()/YARD)}`].filter(Boolean).join(' · ')):'');
 // THE WIND, alone at the top centre (round 13: the hole panel stands alone at
 // the top left; the rise to the hole went to the pin's marker).
 const rise=course.height(course.pin.x,course.pin.z)-course.height(round.position.x,round.position.z);
 setHtml($('rhSubs'),conditions({wind:windFor().wind,playsLike:putt?null:playsLikeYards,rise,putting:putt}).filter(k=>k.id==='wind').map(k=>({...k,unit:'MPH WIND'})).map(k=>
  `<div class="rh-sub" data-sub="${k.id}"><span>${k.id==='wind'?WIND_SVG:''}${escape(k.value)}${k.unit?` <small>${escape(k.unit)}</small>`:''}</span></div>`).join('')
  +`<div class="rh-sub" data-sub="cam"><span><small>CAM</small>${escape(cameraName({mode:view.config.mode,sim:!!view.config.sim,tour:!!tour}))}</span></div>`);
 // The golfer cards.
 const k=round.mode==='skins'&&!rangeMode?skins(round.cards,decidedHoles(round)):null;
 const cards=golferCards(round.players.map((p,i)=>{
  const prof=profileOf(p),lv=prof?levelOf(prof.xp):null,look=prof?looksOf(prof):null;
  const up=i===round.active,{rel,played}=rangeMode?{rel:0,played:0}:toPar(i);
  let note=rangeMode?'':round.done?.[i]?'In':'';
  if(k)note=[skinsText(k.won[i]),note].filter(Boolean).join(' · ');
  return {name:p.name,level:lv?.level,title:look?titleName(look.title)||badgeName(lv.level):'',into:lv?.into,need:lv?.need,rel,played,note,
   ...(rangeMode?{score:{text:up?`SHOT ${practiceShots+1}`:'',under:false}}:{})};
 }),round.active);
 setHtml($('rhCards'),cards.map(g=>{
  const p=round.players[g.seat],prof=profileOf(p),l=prof?looksOf(prof):null;
  const pic=l?framedPicture(l.ball,l.frame,'rh-ballpic'):`<span class="chip-dot" style="background:${playerColour(g.seat)};color:${PLAYER_INK}">${escape(g.name[0]||'P')}</span>`;
  const lv=g.level!=null?`LV ${g.level}`:'',seat=`<i class="rh-seat" style="background:${playerColour(g.seat)}"></i>`;
  const label=rangeMode?(g.up?`${p.name}, hitting. Open ${p.name}'s shots`:`Hand the mat to ${p.name}`):`${p.name}, ${g.score==='E'?'even par':g.score}. Open the scorecard`;
  const score=`<span class="rh-score${g.under?' under':''}">${escape(g.score)}</span>`;
  return g.up
   ?`<button type="button" class="rh-card up" data-player="${g.seat}" aria-label="${escape(label)}"><span><span class="rh-pic">${pic}</span><span class="rh-stack"><span class="rh-who">${escape(g.name)}${seat}</span><span class="rh-ttl">${escape(g.title)}${lv?`<b>${lv}</b>`:''}</span>${g.xp!=null&&lv?`<span class="rh-xp"><b style="width:${(g.xp*100).toFixed(1)}%"></b></span>`:''}</span>${score}</span></button>`
   :`<button type="button" class="rh-card" data-player="${g.seat}" aria-label="${escape(label)}"><span><span class="rh-pic">${pic}</span><span class="rh-who">${escape(g.name)}${seat}${lv?`<span class="rh-lv">${lv}</span>`:''}</span>${g.note?`<span class="rh-note">${escape(g.note)}</span>`:''}${score}</span></button>`;
 }).join(''));
 // The keys along the foot, and the club's code in its block.
 // THE TOOL COLUMN (round 13, frame c-aim): above the map, standing straight,
 // each tool with its key -- in place of the old icon tray and the keys row.
 // Each does what its key does. Menu is there for a mouse (PLACED).
 const TOOL_ICON={cam:'<path d="M3 7h12v10H3zM15 10l6-3v10l-6-3"/>',fly:'<path d="M3 12h13M12 6l6 6-6 6"/>',green:'<path d="M4 18l8-12 8 12z"/>',shots:'<path d="M4 6h16M4 12h16M4 18h10"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',range:'<path d="M4 20h16M7 16l5-10 5 10"/>',tools:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
 // From the one key table (keys.js), so a tool's name and key match the ? list and Help.
 const tools=toolsFor({range:rangeMode}).map(t=>[t.id,t.label,t.key]);
 setHtml($('rhTools'),tools.map(([id,label,key])=>`<button type="button" data-tool="${id}"${id==='range'?' data-hud="range"':''} aria-label="${label[0]+label.slice(1).toLowerCase()} (${key})"><svg viewBox="0 0 24 24" aria-hidden="true">${TOOL_ICON[id]}</svg><span>${label}</span><kbd>${key}</kbd></button>`).join(''));
 setHtml($('rhKeys'),keyHints({putting:putt,monitor:armed,range:rangeMode}).map(h=>h.key==='ESC'||h.key==='R'
  ?`<button type="button" data-hud="${h.key==='R'?'range':'pause'}"><kbd>${h.key}</kbd>${h.text}</button>`:`<span><kbd>${h.key}</kbd>${h.text}</span>`).join(''));
 const cc=document.querySelector('.club-control');if(cc)cc.dataset.code=clubPanel(c).code;
 $('club').__dd?.refresh();
 const shown=shotDisplay({range:rangeMode,choice:shotChoice,putt:false,all:allNumbers});
 $('world').classList.toggle('rh-tiles',shown.kind==='tiles');$('world').classList.toggle('rh-range',!!rangeMode);
 if($('shotChoiceLabel'))$('shotChoiceLabel').textContent=CHOICE_NAMES[shotChoice];
 if(document.getElementById('app').classList.contains('rh-paused'))drawPauseInfo();
}
// A FRIEND'S CHALLENGE, BOTH ENDS (rival.js, 20 October 2026).
//
// What a golfer played with: the monitor if any of their shots this round came
// off it, otherwise the Swing Meter; a round resumed from a save has no record
// of that, and falls back to how the golfer is set to play.
function inputOf(seat){
 let seen=null;
 for(const [k,v] of shotInputs){const [uid,,s]=k.split(':');if(uid===round.uid&&Number(s)===seat){if(v==='monitor')return 'monitor';seen=v;}}
 return seen||playsWith(round.players[seat]);
}
// Whether this round's cards can be sent: stroke play, a whole course, finished.
const canSendCards=()=>round.finished&&round.mode==='stroke'&&!round.endless&&[9,18].includes(round.holes)&&!rangeMode&&!challenge;
function rivalCodeFor(seat){
 const p=round.players[seat];
 return makeRivalCode({name:p.name,course:playingCourseName(),version:GAME_VERSION,settings,holes:round.holes,pars:roundPars(),card:round.cards[seat],putts:round.puttCards[seat],
  rules:rulesOf(round,seat,settings,inputOf(seat),{weatherRound:weatherRoundId()}),log:roundShots(),seat,day:new Date().toISOString().slice(0,10),weekly:round.weekly});
}
// The setup's account of a pasted challenge: the score to beat, the course,
// how many of their shots will be drawn, and the rules they played.
function rivalDetail(r,problem){
 const total=sumScores(r.card),par=(r.pars||[]).reduce((a,b)=>a+b,0),shots=r.shots.flat().length;
 return `<div class="fr-detail"><p><b>${escape(r.name)} shot ${scoreText(total)}${par?` (${parText(total-par)})`:''}</b> on ${escape(r.course)}, ${r.holes} holes${r.day?`, ${escape(r.day)}`:''}. ${shots?`All ${shots} of their shots are drawn on the course as you play.`:'The code carries no shots, so only their card is shown.'}</p>`
  +`<dl class="fr-rules">${describeRules(r.rules).map(([k,v])=>`<dt>${escape(k)}</dt><dd>${escape(v)}</dd>`).join('')}</dl>`
  +`<p class="note">You play under your own rules, set on the next step; the result says where they differed from ${escape(r.name)}’s.</p>`
  +(problem?`<p class="field-error">${escape(problem)}</p>`:'')+'</div>';
}
// At the end of a round against a friend's card: each golfer against it, the
// holes won and lost, and where the rules differed from theirs.
function rivalResultHtml(){
 const r=activeRival();if(!r)return '';
 const rows=round.players.map((p,i)=>{const c=compareCards(r.card,round.cards[i]),diff=rulesDiff(r.rules,rulesOf(round,i,settings,inputOf(i)),r.name);
  return `<div class="rh-res-xp"><span>${escape(compareText(c,r.name,p.name).toUpperCase())}</span><small>${escape(holesText(c))}${diff.length?' · '+escape(diff.join(' ')):''}</small></div>`;}).join('');
 return `<div class="rh-res-golfers rh-res-rival"><h3>Against ${escape(r.name)}’s card · ${scoreText(sumScores(r.card))}</h3>${rows}</div>`;
}
// Each golfer against the card, in a line: "Alex: 2 ahead of Sam after 7".
function rivalLines(){
 const r=activeRival();if(!r)return [];
 return round.players.map((p,i)=>{const c=compareCards(r.card,round.cards[i]);return c.finished?compareText(c,r.name,p.name):`${p.name}: ${compareText(c,r.name)}`;});
}

// ROUND COMPLETE (phase 2), at the head of the final scorecard on the round
// screen. Since 20 October 2026 (the owner: "too much on this screen") it is
// the title, then the card itself (moved up into it by the score panel), then
// the standings with what each golfer earned -- XP, level and handicap -- on
// their own row rather than in a section of its own, then one row of buttons.
// Challenge a friend is one of those buttons; the code box opens under them.
// Round complete plays its family C tune the first time a round's results open.
let roundSoundFor=null;
function roundCompleteHtml(){
 const scramble=round.mode==='scramble',par=roundPars().reduce((a,b)=>a+b,0);
 // A HANDICAP ROUND (net.js) ranks by net score, its strokes off each hole;
 // Stableford by points (stableford.js), net when handicaps are on.
 const netOn=round.handicaps&&!!round.net,strokesOf=i=>netOn?round.net.strokes[i]||[]:[],teamStrokes=t=>netOn?round.net.team?.[t]||[]:[];
 const entries=scramble?[...new Set(round.players.map(p=>p.team))].map(t=>({name:'Team '+t,total:sumScores(netOn?netCard(round.teamCards[t],teamStrokes(t)):round.teamCards[t]),gross:sumScores(round.teamCards[t]),seat:round.players.findIndex(p=>p.team===t)}))
  :round.players.map((p,i)=>({name:p.name,total:sumScores(netOn?netCard(round.cards[i],strokesOf(i)):round.cards[i]),gross:sumScores(round.cards[i]),seat:i,
   ...(round.mode==='stableford'?{points:pointsTotal(round.cards[i].slice(0,round.holes),roundPars(),strokesOf(i))}:{})}));
 const pic=seatPicture;
 // One golfer's gains as a line: a level bar, +XP, the level, the handicap. A
 // team row lists each of its golfers, named.
 const gain=(i,named)=>{const p=round.players[i],prof=profileOf(p);if(!prof)return '';
  const xp=xpThisRound(prof.xpLog,round.uid),lv=levelOf(prof.xp),now=profileSummary(prof).handicap,was=profileSummary({...prof,rounds:(prof.rounds||[]).filter(r=>r.id!==round.uid)}).handicap,hcp=handicapLine(was.index,now.index,now.needed);
  return `<span class="rh-res-gain">${named?`<b>${escape(p.name.toUpperCase())}</b>`:''}<span class="rh-res-bar"><b style="width:${(lv.need?Math.min(1,lv.into/lv.need)*100:0).toFixed(1)}%"></b></span><span>+${xp} XP \u00b7 LV ${lv.level}${hcp?` \u00b7 ${hcp.includes('\u2192')?'HCP ':''}${escape(hcp)}`:''}</span></span>`;};
 // BY THE FORMAT (round-hud.js roundResult): skins ranked by skins won, match
 // play by the team, a tie called a tie.
 const k=round.mode==='skins'?skins(netOn?round.cards.map((c,i)=>netCard(c,strokesOf(i))):round.cards,decidedHoles(round)):null;
 const diff=round.mode==='match'?round.match.A-round.match.B:0;
 const res=roundResult({mode:round.mode,entries:round.mode==='match'?round.players.map((p,i)=>({name:p.name,total:sumScores(round.cards[i]),seat:i,team:p.team})):entries,
  skinsWon:k?.won,carry:k?.carry||0,match:round.mode==='match'?{A:round.match.A,B:round.match.B,holesLeft:diff?round.holes-round.hole-1:0}:null});
 const rows=res.rows.map(r=>{const sc=parScore(r.total-par);
  const seats=scramble?round.players.map((p,i)=>p.team===round.players[r.seat]?.team?i:-1).filter(i=>i>=0):[r.seat];
  const strokes=Number.isFinite(r.total)?scoreText(r.total):'—';
  const big=round.mode==='skins'||round.mode==='stableford'?r.measure:netOn&&Number.isFinite(r.total)?`${strokes} NET`:strokes;
  return `<div class="rh-res-row${r.win?' win':''}${r.tie?' tie':''}"><span class="rh-res-pos">${r.place??'—'}</span><span class="rh-res-pic">${pic(r.seat)}</span><span class="rh-res-who"><span class="rh-res-name">${escape(r.name.toUpperCase())}${r.win?' \u00b7 WINS':r.tie?' \u00b7 TIED':''}${round.mode==='match'?` <i>${escape(r.measure)}</i>`:''}</span>${seats.map(i=>gain(i,scramble)).join('')}</span><span class="rh-res-score">${escape(big)}<small class="${sc.under?'under':''}">${round.mode==='skins'?`${escape(strokes)} · `:''}${escape(sc.text)}</small></span></div>`;}).join('');
 const share=canSendCards();
 // The course's crest beside the title, and an Architect course's founding
 // (crest.js; architect-courses, phase 2).
 const crest=round.endless?'':`<span class="rh-res-crest">${crestSvg({name:playingCourseName(),settings,size:56})}</span>`;
 return `<section class="rh-results"><div class="rh-res-head">${crest}<h2>${escape(res.headline)}</h2>${res.line?`<strong>${escape(res.line)}</strong>`:''}<small>${escape(playingCourseName())} \u00b7 ${escape({scramble:'Team scramble',skins:'Skins',match:'Best-ball match',stableford:'Stableford'}[round.mode]||'Stroke play')}${netOn?' \u00b7 net':''} \u00b7 ${round.holes} holes</small></div>`
  +`<div class="rh-res-stand">${rows}</div>${gainedRoundHtml()}${rivalResultHtml()}${eventResultHtml()}`
  +`<div class="rh-res-actions"><button type="button" class="primary" id="resMenu">Main menu</button><button type="button" class="secondary" id="resNew">New round</button><button type="button" class="secondary" id="resSave">Save card</button>${share?'<button type="button" class="secondary" id="resShare">Challenge a friend</button>':''}</div>`
  +(share?`<div class="rh-res-share" id="resShareBox" hidden><p class="note">Send a card as a code: the course, every hole's score and every shot. Your friend plays it on Fairway ${escape(GAME_VERSION||'')} and sees your ball on every hole.</p>${round.players.length>1?`<div class="rh-res-seats">${round.players.map((p,i)=>`<button type="button" class="secondary" data-rival-seat="${i}">${escape(p.name)}’s card</button>`).join('')}</div>`:''}<textarea id="rivalCodeOut" rows="3" readonly hidden aria-label="Challenge code"></textarea><button type="button" class="secondary" id="rivalSaveFile" hidden>Save as a file</button></div>`:'')
  +'</section>';
}
// PAUSE (Escape), until phase 3's pause screen: the top bar's own controls,
// laid out as a list over the course (round-hud.css), so every one keeps its
// id, its name and its handler.
function drawPauseInfo(){
 const where=rangeMode?'Driving range':`${playingCourseName()} · Hole ${round.hole+1} · Par ${holePar(course)}`;
 $('pauseWhere').textContent=where;
 // The standings beside the list: each golfer, how far through, against par.
 // Each row the golfer's ball in its frame. Where you are is said once, in the
 // PAUSED panel over the left column (the owner, 18 October 2026).
 const ball=i=>{const prof=profileOf(round.players[i]),l=prof?looksOf(prof):null;return l?framedPicture(l.ball,l.frame,'rh-stand-ball'):`<i class="rh-stand-dot" style="background:${playerColour(i)}"></i>`;};
 setHtml($('pauseStand'),rangeMode?'':round.players.map((p,i)=>{const {rel,played}=toPar(i),sc=parScore(rel,played),thru=(round.cards[i]||[]).filter(Number.isFinite).length;
  return `<div${i===round.active?' class="up"':''}>${ball(i)}<span>${escape(p.name)}</span><small>${thru?`THRU ${thru}`:'ON THE TEE'}</small><b${sc.under?' class="under"':''}>${escape(sc.text)}</b></div>`;}).join(''));
 $('pauseConditions').textContent=`${windMph(windFor())} mph wind · ${Math.round(course.bio.temperature*9/5+32)}° · ${$('clockLabel')?.textContent||''}`;
 // THE FORECAST'S LINES (C6): the card's words, under the conditions, for
 // as long as the round lasts; none in a practice challenge or on the range.
 {let fc=$('pauseForecast');const f=forecastNow();
  if(!fc&&$('pauseConditions')){fc=document.createElement('p');fc.id='pauseForecast';fc.className='rh-pause-forecast';$('pauseConditions').after(fc);}
  if(fc){fc.hidden=!f;fc.textContent=f?f.text:'';}}
 // THE ROOM CODE IS SHOWN HERE ONLY in a round (the owner, 20 November 2026):
 // the host's row opens the room (who is in, watching, seated from the next
 // tee); a guest's copies the code.
 const room=$('pauseRoom');
 if(room){const on=online?.phase==='playing';room.hidden=!on;if(on)$('pauseRoomCode').textContent=showRoomCode(online.code);}
}
function setPause(on){
 const app=$('app');
 if(on&&(!hud1||appMode!=='play'))return;
 app.classList.toggle('rh-paused',!!on);
 if(on){keys.clear();if(swing)cancelSwing(true);drawPauseInfo();$('pauseResume')?.focus();
}
 else toggleClockPop(false);
}
// ARROWS AND A CONTROLLER IN THE MENUS (phase 3; ui-focus.js). On the main menu
// and the Esc list the arrows -- or a controller's d-pad or stick -- move between
// the buttons the way a console menu does; Enter, Space or the pad's A presses
// one, and B (or Escape) backs out of the Esc list. A text box, a slider or a
// drop-down keeps its own arrows.
function focusScope(){
 // A box over the screen first (save, leave, the version notice, the welcome:
 // the 1.0 polish, studio round 5): the arrows and a d-pad left it alone, so a
 // controller could not reach the save box's picture views or its Save.
 const box=[...document.querySelectorAll('body>.version-notice')].find(b=>!b.hidden);
 if(box)return box;
 if(document.getElementById('app').classList.contains('rh-paused'))return document.querySelector('.topbar');
 // An open sheet (the lobby, My profile, saved courses...) is a 1.0 screen too.
 if(panel&&!$('drawer').hidden&&$('welcome').hidden&&$('leaveNotice').hidden)return $('drawer');
 if(appMode==='menu'&&!$('mainMenu').hidden&&!panel&&$('welcome').hidden&&$('leaveNotice').hidden&&$('versionNotice').hidden)return $('mainMenu');
 return null;
}
function moveFocus(dir){
 const scope=focusScope();if(!scope)return false;
 // Never what is taken out of the keys' way (tabindex -1, aria-hidden): a 1.0
 // drop-down hides its native select so, behind its own button, and the
 // arrows used to land on that select, which then kept them -- changing its
 // value -- so a keyboard or a d-pad could not leave it (the 1.0 polish: found
 // by tools/ui-flows.mjs on the range's Slope; XAG 112).
 const els=[...scope.querySelectorAll('button,select,a[href],summary')].filter(el=>!el.disabled&&el.tabIndex!==-1&&!el.closest('[aria-hidden="true"]')&&el.offsetParent!==null&&el.getBoundingClientRect().width>0);
 if(!els.length)return false;
 const rects=els.map(el=>{const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};});
 const from=els.indexOf(document.activeElement);
 els[from<0?0:nextFocus(rects,from,dir)].focus();
 gameAudio?.ui?.('move');
 return true;
}
let padNavAt=0;
function menuPad(pad,pressed,now){
 const dir=dirOfPad(pad);
 if(dir){if(now-padNavAt>220){padNavAt=now;moveFocus(dir);}}else padNavAt=0;
 if(pressed(0))document.activeElement?.click?.();
 if(pressed(1)||pressed(9)){if(document.getElementById('app').classList.contains('rh-paused')){setPause(false);gameAudio?.ui?.('back');}
  // B backs out of an open sheet, as it did before sheets joined the menus.
  else if(pressed(1)&&panel){closePanel();gameAudio?.ui?.('back');}}
}
// THE MENUS' SOUNDS (1.0 interface, 17 October 2026): a press on the main menu
// or the Esc list -- a click, Enter, Space or the pad's A -- selects, and a
// locked look in the locker answers with the sour chug. Captured, so the sound
// is not lost when the press swaps the screen away.
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b)return;const scope=focusScope();if(scope&&scope.contains(b))gameAudio?.ui?.('select');},true);
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('.look-item.locked'))gameAudio?.ui?.('locked');},true);
// A golfer's card or chip: on the range it hands the mat over (or, for whoever
// is hitting, opens their shots); on a course it opens the scorecard.
function pickGolfer(i){
 if(rangeMode){
  if(i===round.active||round.players.length<2){openShotList(round.active);return;}
  round.active=i;updateHUD();toast(`${round.player.name} is up.`);return;
 }
 guardStudio(()=>openPanel('score'));
}
// While a panel is open the surrounding chrome softens so it is obvious where
// the focus is. The course itself is left sharp on purpose.
function setPanelFocus(on){$('world').classList.toggle('panel-open',on);document.getElementById('app').classList.toggle('panel-open',on);}
function slider(id,label,value,min,max,unit='',step=1){return `<label class="field">${label}<output id="${id}Value">${value}${unit}</output><input type="range" id="${id}" aria-label="${label}" min="${min}" max="${max}" value="${value}" step="${step}" data-unit="${unit}"></label>`;}
// Every range in a panel gets its readout wired, BY CONVENTION: an output named
// <id>Value, and the unit off the input's own data-unit. `slider()` builds both,
// so use it rather than writing the markup by hand.
//
// THE READOUT IS OPTIONAL AND THE GUARD IS NOT OPTIONAL. This threw on every
// input event for any slider without a matching output, which silently describes
// `labFirmness`, `labStimp` and `timeHour` as well as a pair added by hand for
// green definition. The slider still worked and its own handler still ran, so
// the only symptom was a console filling up -- easy to write off as noise, which
// is exactly what happened before a player reported it.
function wireSliders(root){root.querySelectorAll('input[type=range]').forEach(el=>el.addEventListener('input',()=>{
 const out=$(el.id+'Value');
 if(out)out.textContent=el.value+(el.dataset.unit??'');
}));}
// THE MONITOR SCREEN OPENED FROM SETTINGS GOES BACK TO SETTINGS (audit 5,
// 22 October 2026: Esc there closed everything). Settings' Launch monitor --
// the main menu's settings list and the round's Settings window -- leaves the
// way back here, after the screen is open; panelBack takes it. Opening any
// other sheet ends it, and the routes straight to the monitor (the main menu
// row, the connection chip) clear it. The monitor's own redraws (connect,
// disconnect) open 'monitor' again and keep it.
let monitorReturn=null;
function openPanel(name){
 playRecorder.event('panel');
 if(name!=='monitor')monitorReturn=null;
 if(appMode==='play'&&TOOL_PANELS.has(name)&&popups){openTool(name);return;}
 openSheet(name);
}
// A tool window renders exactly what the sheet would have rendered, so nothing
// about a panel has to know which host it landed in.
function openTool(name){
 if(WINDOW_SETTINGS.has(name)){openSettingsWindow(name);return;}
 stopTour();
 if(dropState)cancelDrop();
 
 // The sheet blurs whatever is behind it, so a tool opened from inside one
 // would arrive smeared. Opening a tool means the sheet has finished.
 closePanel();
 keys.clear();
 // The bag tool opens on whoever is up; the profile page names its own golfer.
 if(name==='bag'){bagOwner=null;bagReturn=null;}
 popups.open(name,{title:panelTitle(name),...POPUP_SIZE[name],render:body=>renderPanel(name,body)});
}
// THE TOOLS & SETTINGS WINDOW (ui-settings.js SETTINGS_TABS): one window in a
// round (the owner, 5 December 2026: Tools and Settings combined), a tab per
// kind of setting, the chosen one drawn by the panel's own renderPanel, with
// the tools tray as its first tab. A panel that redraws itself
// (openPanel(same name)) lands here again and redraws in place. Opening it
// ends a flyover, a drop and any sheet, as Settings always did (the old Tools
// window did none of these).
let settingsTab='tools';
function openSettingsWindow(tab=settingsTab){
 if(tab==='monitor'){popups?.close('settings');openSheet('monitor');monitorReturn=()=>openSettingsWindow(settingsTab);return;}
 settingsTab=windowTab(tab,settingsTab);
 stopTour();if(dropState)cancelDrop();closePanel();keys.clear();
 popups.open('settings',{title:'Tools & settings',width:470,height:620,render:renderSettingsWindow,onClose:()=>{homeClockPop();homeToolsTray();}});
}
// The time of day is the top bar's popover, lent to the window and given back.
function homeClockPop(){const pop=$('clockPop'),home=$('clockButton')?.closest('.sim-time');if(pop&&home&&pop.parentElement!==home){home.append(pop);pop.hidden=true;}}
// The tools tray is lent the same way, and goes home hidden. Its buttons are
// *moved*, never rebuilt, so their ids, their handlers and everything that
// enables and disables them from updateHUD keep working -- and they must be
// home before the window's body is rewritten, or they are thrown away with it.
function homeToolsTray(){const tray=$('toolsTray'),home=document.querySelector('.bottom-area');if(!tray)return;if(home&&tray.parentElement!==home)home.append(tray);tray.hidden=true;}
function renderSettingsWindow(body){
 homeClockPop();homeToolsTray();
 body.innerHTML=`<nav class="sw-tabs" aria-label="Tools and settings">${SETTINGS_TABS.map(([k,l])=>`<button type="button" class="sw-tab${k===settingsTab?' on':''}" data-sw="${k}" aria-pressed="${k===settingsTab}">${escape(l)}</button>`).join('')}</nav><div class="sw-body"></div>`;
 body.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>openSettingsWindow(b.dataset.sw));
 // On a phone the tabs are one row that scrolls sideways (ui-windows.css):
 // the chosen one is brought into it, centred where it can be. Set by hand,
 // since scrollIntoView would scroll the window's body or the page too.
 const nav=body.querySelector('.sw-tabs'),on=nav?.querySelector('.sw-tab.on');
 if(nav&&on&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft+=on.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-on.offsetWidth)/2;
 const host=body.querySelector('.sw-body');
 if(settingsTab==='tools'){const tray=$('toolsTray');if(tray){host.append(tray);tray.hidden=false;}}
 else if(settingsTab==='time'){const pop=$('clockPop');if(view?.daylight&&view.daylight.hour!==null){host.append(pop);pop.hidden=false;buildClockPop();}else host.innerHTML='<p class="note">The time of day is set once a course is out.</p>';}
 else{
  if(settingsTab==='shotdata')host.insertAdjacentHTML('beforeend',`<div class="sw-choice"><span>SHOT NUMBERS</span>${CHOICES.map(c=>`<button type="button" class="sw-pick${c===shotChoice?' on':''}" data-choice="${c}">${escape(CHOICE_NAMES[c])}</button>`).join('')}</div>`);
  const panelHost=document.createElement('div');host.append(panelHost);
  renderPanel(settingsTab,panelHost);
  host.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{shotChoice=saveChoice(b.dataset.choice);drawRoundHud();openSettingsWindow('shotdata');});
 }
 icon();
}
// T and TOOLS in the tool column: the Tools & settings window on its TOOLS
// tab, or closed if it is open on any tab (ui-settings.js toolsKeyStep). The
// tray is the old utility bar, rehoused (homeToolsTray). Nothing in the studio
// reaches this: T is a round's key, and the studio's tool column has no Tools.
function openToolsBox(){
 if(!popups)return;
 const step=toolsKeyStep(popups.isOpen('settings'));
 if(step.close){popups.close('settings');return;}
 openSettingsWindow(step.tab);
}
// The range's controls, open or closed: the tool column, R, and the Esc list.
function toggleRangeBox(){if(popups?.isOpen('range'))closeRangeBox();else openPanel('range');}
// NO FULL SCREEN WHERE IT CANNOT HAPPEN: an iPhone's Safari has no element
// fullscreen at all, so its tool button hides there (#app.no-fullscreen); added
// to the home screen the game already opens without Safari's bars.
async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Fullscreen is unavailable in this browser view.');}}
function openSheet(name){stopTour();
 // Play opens on its first step from the menu, on Golfers during a round.
 if(name==='round'&&panel!=='round'){challengeStep=0;lobbyStep=lobbyOpenStep??(appMode==='play'?1:0);lobbyOpenStep=null;lobbySaved=false;endlessStep=0;weeklyStep=0;rivalStep=0;}
 if(name!=='score')cancelAdvance();
 // A DIFFERENT SHEET OPENS AT ITS TOP (audit 6, 22 October 2026): #drawerContent
 // holds every sheet, and its scroll outlived the one scrolled -- after a Help
 // topic had brought its page up on a phone, My profile opened 328 px down,
 // its tabs above the screen. The same sheet redrawn keeps its place (the
 // range controls keep theirs on purpose). Set once the drawer shows: a hidden
 // element takes no scroll.
 const fromTop=panel!==name||$('drawer').hidden;
 if(dropState)cancelDrop();panel=name;syncMenuOverlay();keys.clear();$('drawer').dataset.panel=name;$('drawer').hidden=false;$('drawerBackdrop').hidden=false;if(fromTop)$('drawerContent').scrollTop=0;setPanelFocus(true);
 $('drawerTitle').textContent=panelTitle(name);
 // Over the title, where the sheet was opened from (the 1.0 polish, W4; it read
 // "MAKE IT YOURS" on every sheet).
 $('drawerEyebrow').textContent=appMode==='studio'?'Course studio':appMode==='play'&&!menuBackdrop?(rangeMode?'Driving range':round?.endless?'Endless run':challenge?'Challenge':'In a round'):'Main menu';
 syncNav();updateStudioState();
 renderPanel(name,$('drawerContent'));
 focusSheetStart();
}
// THE KEYS START WHERE THE EYE DOES (the 1.0 polish, UI_POLISH.md W2): on the
// open step's chosen card, else its first button or drop-down; the close button
// only when the sheet has neither. Every sheet used to open on the close button
// in the far top corner, so the first arrow went to whatever lay below that
// corner. A text box is never the start: typed keys would land in it.
// CHOSEN BY THE KEYS, THE KEYS GO TO START (the 1.0 polish, the way in round
// 4): after the LAST choice a screen asks -- a game that needs nothing more,
// a saved course, a landscape, a format, a challenge -- is made with Enter or a
// pad's A, the keys land on the screen's start button, so the next press
// plays (not after Saved course or Friend challenge, which ask for the course
// or the code next: the jump went past that choice); the arrows still go back to the choices. A click with no pointer
// behind it (`detail` 0) is how Enter and the pad press a button here; a
// mouse's own click moves nothing.
const START_BUTTONS='#startRound,#challengeGo,#rangeGo,#growStudio';
const KEY_CHOICES='.sx-card[data-game]:not([data-game=studio]):not([data-game=saved]):not([data-game=friend]),.sx-card[data-course],.sx-land,.sd-lands>.option,.sx-format-card,.chal-card';
let keyChoice=false;
function focusStartButton(){
 const b=[...document.querySelectorAll(START_BUTTONS)].find(e=>!e.disabled&&e.offsetParent!==null&&e.getBoundingClientRect().width>0);
 if(b)b.focus({preventScroll:true});
 return !!b;
}
document.addEventListener('click',e=>{
 if(e.detail!==0||!e.target.closest?.('#drawer')||!e.target.closest(KEY_CHOICES))return;
 keyChoice=true;
 // The same sheet may redraw (Play goes to the game's own step) or not (a
 // landscape in the studio): either way, once it has settled.
 setTimeout(()=>{if(keyChoice&&focusStartButton())keyChoice=false;},0);
},true);
function focusSheetStart(){
 if(keyChoice){keyChoice=false;if(focusStartButton())return;}
 const root=$('drawerContent'),page=root.querySelector('.sx-page:not([hidden])')||root;
 const usable=e=>!e.disabled&&e.offsetParent!==null&&e.getBoundingClientRect().width>0;
 const pick=[...page.querySelectorAll('button.on,button[aria-pressed=true]')].find(usable)||[...page.querySelectorAll('button,select')].find(usable);
 // Without scrolling: a sheet opens at its top (audit 6, *A different sheet
 // opens at its top*); the first arrow brings the cursor into view.
 (pick||$('closeDrawer')).focus({preventScroll:true});
}

// Panels you consult while deciding what to hit. These open as floating windows
// so the course stays visible behind them and several can be up at once. The
// rest -- setting up a round, the scorecard, the studio -- are once-a-round
// forms, and a wide sheet that takes the whole screen is right for those.
const TOOL_PANELS=new Set(['camera','graphics','sound','bag','flight','putting','shot','range','lab','views','shotdata']);
const POPUP_SIZE={camera:{width:344,height:382},graphics:{width:352,height:300},sound:{width:330,height:360},bag:{width:372,height:430},flight:{width:360,height:430},putting:{width:344,height:330},shot:{width:344,height:520},range:{width:720,height:560},lab:{width:352,height:470},views:{width:392,height:412},shotdata:{width:360,height:470}};
const PANEL_TITLES={online:'Play online',tour:'Fairway Tour',challenge:'Challenge',profile:'My profile',course:'Course studio',round:'Play',camera:'Camera & bay',monitor:'Launch monitor',score:'The scorecard',shot:'Swing',help:'Keys & help',bag:'Bag',flight:'Turf settings',lab:'Lab tools',views:'Shot views',range:'Range controls',putting:'Putting options',library:'Saved courses',graphics:'Graphics & performance',sound:'Sound',shotdata:'Shot data'};
// One panel key, three variants -- a round, a practice ground and an endless
// run -- so the heading has to follow the variant, not the key. All three used
// to read "Your next round", which is wrong on two of them.
const panelTitle=name=>name!=='round'?PANEL_TITLES[name]
 :(rangeSetup||rangeMode)?'Driving range'
 :endlessSetup?'Endless run'
 :weeklySetup?'Course of the week'
 :rivalSetup?'A friend’s challenge'
 :challengeSetup?'Challenges'
 :(appMode==='play'&&!menuBackdrop)?'Golfers & rules'
 :PANEL_TITLES.round;

// Builds one panel's controls into whichever host is showing it. Nothing in
// here knows whether that host is the sheet or a floating window, which is the
// whole point: the panel is the same panel either way.
// The saved-round list, rendered inside the round panel's own tab. It used to be
// a separate panel reached from the main menu; a player looking for their saved
// rounds now finds them beside the thing that makes them.
function roundCards(){
 const rounds=listRounds();
 const when=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});};
 if(!rounds.length)return '<p class="note">No saved rounds yet. When you leave a round in progress, Fairway offers to keep it here.</p>';
 return `<div class="course-list">`+rounds.map(r=>{
  const s=r.summary,stale=r.generator!==(s?.endless?GENERATOR_VERSION:generatorFor(r.settings));
  const where=s.finished?'Finished':s.endless?`Endless · hole ${s.hole}`:`Hole ${s.hole} of ${s.holes}`;
  if(renamingRound===r.id)
   return `<div class="course-card"><label class="field course-rename">Rename this round<input id="renameRoundInput" maxlength="${MAX_NAME}" value="${escape(r.name)}"></label>`
    +`<div class="course-card-actions"><button class="secondary" data-rround-save="${r.id}">Save name</button>`
    +`<button class="secondary" data-rround-cancel="1">Cancel</button></div></div>`;
  return `<div class="course-card"><div class="course-meta"><strong>${escape(r.name)}</strong>`
   +`<span>${where} · ${s.players} player${s.players===1?'':'s'} · ${escape(FORMAT_NAMES[s.format]||s.format)}${s.strokes?` · ${s.strokes} strokes`:''}</span>`
   +`<span class="course-when">${when(r.saved)}${stale?' · built by an earlier generator':''}</span></div>`
   // EXPORT LIVES ON THE ROW. The tab listed saved rounds and then offered an
   // export of the LIVE one underneath, which is a different round from any of
   // the ones on screen -- so the obvious reading of "export" in this tab was
   // the one thing the button did not do.
   +`<div class="course-card-actions"><button class="secondary" data-resume="${r.id}">Resume</button>`
   +`<button class="secondary" data-rround="${r.id}">Rename</button>`
   +`<button class="secondary" data-export-round="${r.id}">Export</button>`
   +`<button class="secondary" data-forget="${r.id}" aria-label="Delete ${escape(r.name)}">Delete</button></div></div>`;
 }).join('')+`</div>`;
}
// A saved round as a file, in the same shape `saveRecord` writes and the import
// reads -- a round on the shelf and the round in your hands are one format.
const roundFileName=name=>'fairway-'+(String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'round')+'.json';
function wireRoundCards(content){
 content.querySelectorAll('[data-resume]').forEach(b=>b.onclick=()=>resumeRound(b.dataset.resume));
 // Asks twice, as deleting a saved course does (the 1.0 polish; TODO had one
 // click for a round and two for a course: "pick one").
 content.querySelectorAll('[data-forget]').forEach(b=>b.onclick=()=>{
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.title='Press again to delete';toast(`Press delete again to remove “${findRound(b.dataset.forget)?.name||'this round'}”.`);setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.title='Delete';}},DELETE_ARM_MS);return;}
  deleteRound(b.dataset.forget);openPanel('round');toast('Saved round deleted.');});
 content.querySelectorAll('[data-export-round]').forEach(b=>b.onclick=()=>{
  const rec=findRound(b.dataset.exportRound);
  if(!rec){toast('That round is no longer saved.');return openPanel('round');}
  download(roundFileName(rec.name),JSON.stringify({version:2,schema:rec.schema,generator:rec.generator,
   settings:rec.settings,round:rec.round,camera:rec.camera},null,2),'application/json');
  toast(`Exported “${rec.name}”.`);
 });
 content.querySelectorAll('[data-rround]').forEach(b=>b.onclick=()=>{renamingRound=b.dataset.rround;openPanel('round');});
 content.querySelectorAll('[data-rround-cancel]').forEach(b=>b.onclick=()=>{renamingRound=null;openPanel('round');});
 content.querySelectorAll('[data-rround-save]').forEach(b=>b.onclick=()=>{
  try{renameRound(b.dataset.rroundSave,$('renameRoundInput').value);renamingRound=null;openPanel('round');toast('Round renamed.');}
  catch(e){$('roundsError').textContent=e.message;}
 });
 if($('renameRoundInput')){requestAnimationFrame(()=>{const el=$('renameRoundInput');if(el){el.focus();el.select();}});
  $('renameRoundInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();content.querySelector('[data-rround-save]')?.click();}if(e.key==='Escape'){renamingRound=null;openPanel('round');}};}
}
// MY PROFILE. Everything here is worked from the store at the moment the page
// opens, so there is no second copy of any number to fall out of step. It opens
// on the main profile; the strip across the top switches to anyone else.
let renamingProfile=false,viewingProfile=null;
const profileWhen=t=>{const d=new Date(t);return isNaN(d)||!t?'':d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});};
const pct=({hit,of})=>of?`${Math.round(hit/of*100)}%`:'—';
const toParText=rel=>rel===0?'E':(rel>0?'+':'')+(Math.round(rel*100)/100);
const hcpText=i=>i===null?'—':i<0?'+'+(-i).toFixed(1):i.toFixed(1);
function profileCard(r){
 const t=roundTotals(r),stale=r.course?.generator!==(r.endless?GENERATOR_VERSION:generatorFor(r.course?.settings));
 const of=r.endless?`Endless · ${t.played} hole${t.played===1?'':'s'}`:t.played>=r.holes?`${r.holes} holes`:`${t.played} of ${r.holes} holes`;
 const format=FORMAT_NAMES[r.mode]||'Stroke play';
 const tags=[qualifies(r)?'<em class="profile-tag counts">Counts toward handicap</em>':'',r.mode==='scramble'?'<em class="profile-tag">Team score</em>':'',stale?'<em class="profile-tag">Earlier generator</em>':''].join('');
 const tip=stale?' title="Fairway&#39;s generator has changed since, so the land will grow a little differently."':'';
 return `<div class="course-card profile-round"><div class="profile-round-score" data-side="${parSide(t.rel,t.played)}"><strong>${scoreText(t.score)}</strong><small>${toParText(t.rel)}</small></div>`
  +`<div class="course-meta"><strong>${escape(r.course?.name||'A course')}</strong>`
  +`<span>${of} · ${format}${r.players>1?` · ${r.players} players`:''}</span>`
  +`<span class="course-when">${profileWhen(r.started)}${tags}</span></div>`
  +`<div class="course-card-actions"><button class="secondary" data-replay-course="${escape(r.id)}"${tip}><i data-lucide="rotate-ccw"></i> Replay this course</button><button class="secondary" data-remove-round="${escape(r.id)}" aria-label="Remove ${escape(r.course?.name||'this round')} from the history">Remove</button></div></div>`;
}
// THE LOOK (Phase 5): the ball finishes, tracers and titles in the reward
// table, the ones earned to put on and the rest shown with the level that
// brings them. One kind at a time, on tabs.
let lookTab='ball';
// A TRACER, SHOWN AS IT FLIES (the owner, 15 October 2026): a small flight
// arc in its colours, with its head, core, dash, zigzag and glints, moving the
// way the real one does -- colours running, dashes marching, flicker, glints
// twinkling or falling. CSS for the movement, one SMIL transform for the
// running colours (left out when the player asks for reduced motion).
const FLIGHT='M3 27 Q48 -10 97 17',JAGGED='M3 27 L13 17 L19 20 L29 9 L37 12 L47 4 L57 8 L66 5 L76 11 L86 10 L97 17';
const onArc=t=>({x:(1-t)*(1-t)*3+2*(1-t)*t*48+t*t*97,y:(1-t)*(1-t)*27+2*(1-t)*t*-10+t*t*17});
function tracerPreview(id){
 const st=TRACERS[id]||TRACERS.classic,cols=st.colours,g='tp-'+id,d=st.jag?JAGGED:FLIGHT,w=Math.max(1.6,Math.min(5,st.width*.45));
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ring=st.shift?[...cols,cols[0]]:cols;
 const stops=ring.map((c,i,a)=>`<stop offset="${a.length>1?(i/(a.length-1)).toFixed(3):0}" stop-color="${c}"/>`).join('');
 const move=st.shift&&!still?`<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="1 0" dur="${(.75/st.shift).toFixed(1)}s" repeatCount="indefinite"/>`:'';
 const cls=[st.dash?'tp-dash':'',st.flicker?'tp-flicker':''].join(' ').trim();
 let svg=`<defs><linearGradient id="${g}" x1="0" x2="1" spreadMethod="repeat">${stops}${move}</linearGradient></defs>`
  +`<path d="${d}" stroke="url(#${g})" stroke-width="${w.toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${st.opacity??1}"${st.dash?' stroke-dasharray="6 4"':''}${cls?` class="${cls}"`:''}/>`;
 if(st.head)svg+=`<path d="${d}" pathLength="100" stroke="url(#${g})" stroke-width="${(w*2.3).toFixed(1)}" stroke-dasharray="0 84 16 0" fill="none" stroke-linecap="round"${st.flicker?' class="tp-flicker"':''}/>`;
 if(st.core)svg+=`<path d="${d}" stroke="${st.core.colour}" stroke-width="${Math.max(.8,st.core.width*.4).toFixed(1)}" fill="none" stroke-linecap="round"${st.flicker?' class="tp-flicker"':''}/>`;
 if(st.sparkle)svg+=[.5,.6,.68,.76,.83,.9].map((t,k)=>{const p=onArc(t);return `<circle cx="${p.x.toFixed(1)}" cy="${(p.y+(k%2?2:-2)).toFixed(1)}" r="1.3" fill="${st.sparkle.colour}" class="tp-twinkle${st.sparkle.fall?' tp-fall':''}" style="animation-delay:${(k*.2).toFixed(1)}s"/>`;}).join('');
 svg+='<circle cx="97" cy="17" r="2.4" fill="#fbfaf2"/>';
 return `<svg class="tracer-preview" viewBox="0 0 100 30" aria-hidden="true">${svg}</svg>`;
}
// THE FLOURISHES, AND WHEN EACH PLAYS (the owner asked where to find them, 15
// October 2026). Visual only; once earned they play by themselves, the rarest
// that fits the hole.
const FLOURISH_WHEN={'sparkle-par':'When you make a par','confetti-birdie':'When you make a birdie','fireworks-eagle':'When you make an eagle or better','ring-chip-in':'When you chip in for par or better','fireworks-birdie':'Every birdie, in place of the confetti','lantern-ace':'When you make a hole in one','gold-flourishes':'Every flourish you have, in gold'};
// A small padlock on what is not earned yet; its colours still show.
const LOCK='<svg class="look-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none"/></svg>';
function lookPicker(profile){
 const look=looksOf(profile),lv=look.level,tab=k=>`<button class="panel-tab${lookTab===k?' active':''}" role="tab" aria-selected="${lookTab===k}" data-look-tab="${k}">${({ball:'Ball',tracer:'Tracer',title:'Title',frame:'Frame',skin:'Meter',flourish:'Flourishes'})[k]}${(l=>` <small class="look-count">${l.filter(r=>r.level<=lv).length}/${l.length}</small>`)(rewardsOf(k).filter(r=>!SECRET_FLOURISHES.has(r.id)))}</button>`;
 const item=(r,inner,kind=r.kind)=>{const has=r.level<=lv,on=look[kind]===r.id;
  return `<button class="look-item${on?' on':''}${has?'':' locked'}" ${has?`data-wear="${kind}:${r.id}"`:'disabled'} aria-pressed="${on}" title="${has?escape(r.name):`${escape(r.name)}: level ${r.level}`}">${has?'':LOCK}${inner}<span>${escape(r.name)}</span>${has?'':`<small>Level ${r.level}</small>`}</button>`;};
 let body;
 if(lookTab==='tracer')body=`<div class="look-grid">${rewardsOf('tracer').map(r=>item(r,tracerPreview(r.id))).join('')}</div><p class="research-label">Your shots fly in your tracer, and at the end of a hole your lines are drawn in it too.</p>`;
 else if(lookTab==='frame')body=`<div class="look-grid balls">${rewardsOf('frame').map(r=>item(r,framedPicture(look.ball,r.id))).join('')}</div><p class="research-label">Plain colours from the start, a frame with every badge, and moving ones further up. Until you choose one, you wear your newest badge's.</p>`;
 else if(lookTab==='flourish')body=`<canvas class="flourish-preview" id="flourishPreview" aria-hidden="true"></canvas><div class="look-grid flourishes">${rewardsOf('flourish').filter(r=>!SECRET_FLOURISHES.has(r.id)||profile.achievements?.ace).map(r=>{const has=r.level<=lv;return `<button class="look-item${has?' on':' locked'}" data-flourish-preview="${r.id}" title="Watch it">${has?'':LOCK}<b>${escape(r.name)}</b><span>${escape(FLOURISH_WHEN[r.id]||'')}</span><small>${has?'Earned · tap to watch':`Level ${r.level} · tap to watch`}</small></button>`;}).join('')}</div><p class="research-label">Flourishes play over the cup when you hole out, once earned: the rarest that fits the hole. They make no sound.</p>`;
 else if(lookTab==='skin')body=`<div class="look-grid">${rewardsOf('skin').map(r=>{const s=METER_SKINS[r.id];return item(r,`<i class="skin-swatch" style="--sm-track:${s.track};--sm-edge:${s.edge};--sm-zone:${s.zone};--sm-perfect:${s.perfect};--sm-target:${s.target}"><b class="z"></b><b class="p"></b><b class="t"></b></i>`);}).join('')}</div><p class="research-label">The Swing Meter's look on your turns. The zones and the timing are the same in every skin.</p>`;
 else if(lookTab==='title'){const titles=rewardsOf('title'),earned=profile.achievements||{};
  // Round 14: the 1.0 drop-down (ui-dropdown.js) reads the level or the
  // achievement on the right, and how to earn a locked one.
  const opt=(r,has,why)=>`<option value="${r.id}" ${has?'':'disabled'} ${look.title===r.id?'selected':''} data-right="${escape(why.toUpperCase())}" data-earn="${escape(why.toUpperCase())}">${escape(r.name)}</option>`;
  body=`<label class="field">Title, under your name<select id="wearTitle" data-dd-label="Title" aria-label="Title, under your name"><option value="">None</option><optgroup label="From levels">${titles.map(r=>opt(r,r.level<=lv,`LV ${r.level}`)).join('')}</optgroup><optgroup label="From achievements">${ACHIEVEMENT_TITLES.map(r=>opt(r,!!earned[r.achievement],achievement(r.achievement).name)).join('')}</optgroup></select></label>`;}
 else body=`<div class="look-grid balls">${rewardsOf('ball').map(r=>item(r,`<img class="ball-avatar" src="${ballPicture(r.id)}" alt="">`)).join('')}</div>`;
 return `<h3>Your look</h3><div class="panel-tabs look-tabs" role="tablist" aria-label="Your look">${[...WEARABLE,'flourish'].map(tab).join('')}</div>${body}`;
}
// THE ACHIEVEMENTS (Phase 7): every one, earned or not, with what it takes,
// its XP, its title, and how far along a counted one is.
// THE TROPHY CABINET (the fairway-tour goal, SPEC 6): the main profile's
// Fairway Tour record across every tour on the device -- events played,
// wins, majors, seasons won, best finish -- and each win by name.
function tourCabinet(profile){
 if(profile?.id!==mainProfile(profiles)?.id)return '';
 const rec=tourRecord(fwStore().tours);
 if(!rec.events)return `<h3>Fairway Tour <span class="beta-tag">BETA</span></h3><p class="note">No tour events played yet. Fairway Tour on the main menu starts a season.</p>`;
 return `<h3>Fairway Tour <span class="beta-tag">BETA</span> <small>${rec.events} event${rec.events===1?'':'s'}</small></h3><p>${rec.wins} win${rec.wins===1?'':'s'} · ${rec.majors} major${rec.majors===1?'':'s'} · ${rec.titles} season title${rec.titles===1?'':'s'} · ${rec.top10} top ten${rec.top10===1?'':'s'} · ${rec.cuts} cuts made${rec.best?` · best finish ${escape(rec.best)}`:''}</p>`
  +(rec.trophies.length?`<ul class="achievement-list">${rec.trophies.map(x=>`<li class="achievement earned"><b>${escape(x.name)}</b><span>${escape(x.tour)} · season ${x.season}${x.major?' · a major':''}</span></li>`).join('')}</ul>`:'');
}
// STROKES GAINED ON MY PROFILE: every hole that kept them, a round's worth
// (eighteen holes) at a time, so the part of the game costing most shows.
function gainedProfileHtml(profile){
 const g=gainedSummary(profile);
 if(!g.holes)return `<h3>Strokes gained <span class="beta-tag">BETA</span></h3><p class="note">Played from now on, each round is measured shot by shot against a scratch golfer: off the tee, approach, around the green and putting.</p>`;
 const per=k=>g[k]*18/g.holes,worst=GAINED_PARTS.reduce((w,k)=>per(k)<per(w)?k:w,GAINED_PARTS[0]);
 return `<h3>Strokes gained <span class="beta-tag">BETA</span> <small>${(g.holes/18).toFixed(1)} rounds' worth</small></h3><p>${GAINED_PARTS.map(k=>`${escape(GAINED_NAMES[k])} <b>${gainedText(per(k))}</b>`).join(' · ')} · a round, against a scratch golfer. Total ${gainedText(per('total'))}.</p><p class="note">${escape(GAINED_NAMES[worst])} costs you the most.</p>`;
}
function achievementList(profile){
 const e=profile.achievements||{};
 const row=a=>{const at=e[a.id],p=progressOf(a,profile);
  return `<li class="achievement${at?' earned':''}"><b>${escape(a.name)}</b><span>${escape(a.how)}${a.title?` Title: <i>${escape(a.title)}</i>.`:''}</span><small>${at?`Earned ${profileWhen(at)}`:p?`${Math.min(p[0],p[1])} of ${p[1]}`:''} · ${a.xp} XP</small>${!at&&p?`<i class="level-bar"><b style="width:${Math.round(Math.min(1,p[0]/p[1])*100)}%"></b></i>`:''}</li>`;};
 return `<h3>Achievements <small>${Object.keys(e).length} of ${ACHIEVEMENTS.length}</small></h3><ul class="achievement-list">${ACHIEVEMENTS.map(row).join('')}</ul>`;
}
function renderProfile(content){
 if(!profiles){content.innerHTML='<p>Nobody has signed the card yet.</p><button class="primary" id="profileStart">Enter your name</button>';$('profileStart').onclick=()=>{closePanel();showWelcome();};return;}
 const profile=findProfile(profiles,viewingProfile)||mainProfile(profiles),isMain=profile.id===profiles.main;
 viewingProfile=profile.id;
 const s=profileSummary(profile),h=s.handicap,c=s.counters;
 const hcpNote=h.index===null?`${h.needed} more finished 9 or 18 hole round${h.needed===1?'':'s'} to get one.`
  :`From ${h.rounds} round${h.rounds===1?'':'s'}: the best ${h.counted} of the last ${Math.min(20,h.rounds)}.`;
 const num=v=>v.toLocaleString(undefined,{maximumFractionDigits:1});
 const tile=(label,value,help)=>`<div class="stat-tile"${help?` title="${escape(help)}"`:''}><strong>${value}</strong><span>${escape(label)}</span></div>`;
 const counters=COUNTERS.map(k=>tile(k.label,`${num((c[k.key]||0)*(k.scale||1))}${k.unit?` <small>${k.unit}</small>`:''}`,k.help)).join('');
 const bests=BESTS.map(k=>tile(k.label,s.bests[k.key]?`${num(s.bests[k.key])} <small>${k.unit}</small>`:'—',k.help)).join('');
 const most=Math.max(1,...Object.values(s.types));
 const types=SCORE_TYPES.map(t=>`<div class="score-type"><span>${t.label}</span><i style="--w:${(s.types[t.key]/most*100).toFixed(1)}%"></i><strong>${s.types[t.key]}</strong></div>`).join('');
 const avg=v=>v===null?'—':v.toFixed(2);
 const best=b=>b?`${scoreText(b.t.score)} <small>${toParText(b.t.rel)}</small>`:'—';
 // Main first, then everyone else in the order they joined.
 const everyone=[mainProfile(profiles),...profiles.profiles.filter(p=>p.id!==profiles.main)];
 const strip=everyone.length>1?`<div class="panel-tabs profile-switch" role="tablist" aria-label="Players">${everyone.map(p=>
  `<button class="panel-tab${p.id===profile.id?' active':''}" role="tab" aria-selected="${p.id===profile.id}" data-view-profile="${p.id}">${ballAvatar(p,'tiny')}${escape(p.name)}${p.id===profiles.main?' <small>main</small>':''}</button>`).join('')}</div>`:'';
 const head=renamingProfile
  ?`<div class="profile-rename"><label class="field">Name<input id="profileNameInput" maxlength="${MAX_PLAYER_NAME}" value="${escape(profile.name)}"></label><div class="course-card-actions"><button class="secondary" id="profileNameSave">Save name</button><button class="secondary" id="profileNameCancel">Cancel</button></div><p class="field-error" id="profileError"></p></div>`
  :`<div class="profile-id">${ballAvatar(profile,'profile-avatar')}<div><h3>${escape(profile.name)}${isMain?' <em class="profile-tag counts">Main profile</em>':''}</h3>${(t=>t?`<em class="golfer-title">${escape(t)}</em>`:'')(titleName(looksOf(profile).title))}<small>Playing since ${profileWhen(profile.created)} · ${s.roundsPlayed} round${s.roundsPlayed===1?'':'s'} · ${s.holes} hole${s.holes===1?'':'s'}</small>`
   +`<div class="profile-actions">${isMain?'':`<button class="secondary" id="profileMakeMain">Make main profile</button><button class="secondary" id="profileDelete">Remove ${escape(profile.name)}</button>`}</div><p class="field-error" id="profileError"></p></div>`
   +`<button class="small-icon" id="profileRename" aria-label="Change ${escape(profile.name)}'s name" title="Change the name"><i data-lucide="pencil"></i></button></div>`;
 const lv=levelOf(profile.xp);
 // The note is shown once per golfer (the owner's call: no XP back-fill).
 const xpNote=!!profile.xpNew;if(xpNote){delete profile.xpNew;storeProfiles(profiles);}
 content.innerHTML=`<div class="profile">${strip}`
  +(xpNote?`<p class="note xp-new"><b>New: XP and levels.</b> ${XP_NEW_TEXT}</p>`:'')
  +`<div class="profile-head">${head}<div class="profile-level"><small>LEVEL · ${escape(badgeName(lv.level).toUpperCase())}</small><strong>${lv.level}</strong><span>${lv.into.toLocaleString()} of ${lv.need.toLocaleString()} XP to level ${lv.level+1}</span><i class="level-bar"><b style="width:${Math.round(lv.into/lv.need*100)}%"></b></i></div><div class="profile-hcp"><small>SIM HANDICAP</small><strong>${hcpText(h.index)}</strong><span>${hcpNote}</span></div></div>`
  +lookPicker(profile)+achievementList(profile)+challengeRecords(profile)+tourCabinet(profile)+gainedProfileHtml(profile)
  +`<h3>Overall</h3><div class="stat-grid">${counters}${bests}</div>`
  +`<h3>Scoring</h3><div class="profile-scoring"><div class="score-types">${types}</div><div class="stat-grid compact">`
  +tile('Par 3 average',avg(s.scoringAverage[3]))+tile('Par 4 average',avg(s.scoringAverage[4]))+tile('Par 5 average',avg(s.scoringAverage[5]))
  +tile('Putts per hole',avg(s.puttsPerHole),'Putts struck plus putts awarded, per hole.')+tile('Fairways hit',pct(s.fairways),'Tee shots on par 4s and 5s that finished on the fairway.')+tile('Greens in regulation',pct(s.greens),'On the green in par minus two strokes or fewer.')
  +tile('Best 9',best(s.best9),s.best9?s.best9.r.course?.name:'')+tile('Best 18',best(s.best18),s.best18?s.best18.r.course?.name:'')+`</div></div>`
  +`<h3>Bag</h3><div class="profile-bag">${bagClubsSafe(profile).map(c=>`<span>${escape(c.label)} <b>${c.carry}</b></span>`).join('')}</div><div class="profile-actions"><button class="secondary" id="profileBag"><i data-lucide="briefcase"></i> Edit ${escape(profile.name)}'s bag</button></div>`
  +`<h3>Round history</h3>${s.history.length?`<div class="course-list">${s.history.map(profileCard).join('')}</div>`:'<p class="note">No rounds yet. Finish a hole and the round shows up here, with a button to play the same course again.</p>'}`
  +`<h3>Back up &amp; move</h3><p class="note">Players live in this browser on this device, and the game opened from the download, from the server and on a phone each keep their own. A backup file holds everyone; restoring it adds to the players already here and never removes any.</p>`
  +`<div class="profile-actions profile-backup"><button class="secondary" id="profilesExport"><i data-lucide="download"></i> Save a backup file</button><button class="secondary" id="profilesImport"><i data-lucide="upload"></i> Restore from a backup</button></div><p class="field-error" id="backupError"></p>`
  +`<p class="note">Every golfer in a group is a profile, picked in the group setup; a new player gets one the moment they join. The sim handicap follows the World Handicap System: every finished 9 or 18 hole round becomes a score differential, holes are capped at net double bogey, and the index is the average of the best 8 of the last 20. Fairway's courses have never been rated, so each is rated from its length alone, the way the USGA's yardage formula rates a course; its hazards, slopes and greens are not counted. Scramble scores belong to the team and stay out of the totals. Profiles live in this browser on this device.</p>`
  +hubBlocks(profile,s,lv)
  +`</div>`;
 buildProfileHub(content.querySelector('.profile'),{tab:profileHubTab,onTab:t=>{profileHubTab=t;}});
 icon();
 const fail=e=>{const el=$('profileError');if(el)el.textContent=e.message;};
 $('profilesExport').onclick=()=>{try{download('fairway-players.json',exportProfiles(profiles),'application/json');toast(`Saved ${profiles.profiles.length} player${profiles.profiles.length===1?'':'s'} to a backup file.`);}catch(e){fail(e);}};
 $('profilesImport').onclick=()=>pickBackup(r=>{viewingProfile=profiles.main;openPanel('profile');toast(restoreSummary(r));},e=>{const el=$('backupError');if(el)el.textContent=e.message;});
 content.querySelectorAll('[data-view-profile]').forEach(b=>b.onclick=()=>{viewingProfile=b.dataset.viewProfile;renamingProfile=false;openPanel('profile');});
 // Putting on a ball, a tracer or a title: saved to the golfer, and on the
 // course at once if they are up.
 content.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{
  const [kind,item]=b.dataset.wear.split(':');
  try{setProfileWorn(profiles,profile.id,kind,item,levelOf(profile.xp).level);}catch(e){fail(e);return;}
  lookTab=kind;if(course&&round)updateHUD();openPanel('profile');
 });
 if($('wearTitle'))$('wearTitle').onchange=e=>{try{setProfileWorn(profiles,profile.id,'title',e.target.value,levelOf(profile.xp).level);}catch(err){fail(err);return;}if(course&&round)updateHUD();openPanel('profile');};
 content.querySelectorAll('[data-look-tab]').forEach(b=>b.onclick=()=>{lookTab=b.dataset.lookTab;openPanel('profile');});
 // "Everything in gold" previews the birdie's confetti, in gold.
 content.querySelectorAll('[data-flourish-preview]').forEach(b=>b.onclick=()=>{const c=$('flourishPreview'),id=b.dataset.flourishPreview,gold=id==='gold-flourishes';if(c){c.hidden=false;playFlourish(c,gold?'confetti-birdie':id,()=>({x:c.clientWidth/2,y:c.clientHeight-18}),{gold});}});
 content.querySelectorAll('[data-replay-course]').forEach(b=>b.onclick=()=>replayFromHistory(profile,b.dataset.replayCourse));
 // Two presses, like removing a player: a round's scores cannot be put back.
 content.querySelectorAll('[data-remove-round]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.removeRound;
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Remove from history? Press again';return;}
  removeRound(profile,id);storeProfiles(profiles);profileSynced='';updateMenuProfile();openPanel('profile');
  toast(`Round removed from ${profile.name}'s history. Its scores no longer count toward the sim handicap.`);
 });
 if($('profileBag'))$('profileBag').onclick=()=>{bagOwner=profile.id;bagReturn='profile';openSheet('bag');};
 if($('profileRename'))$('profileRename').onclick=()=>{renamingProfile=true;openPanel('profile');};
 if($('profileNameCancel'))$('profileNameCancel').onclick=()=>{renamingProfile=false;openPanel('profile');};
 if($('profileMakeMain'))$('profileMakeMain').onclick=()=>{setMainProfile(profiles,profile.id);useMainProfile();updateMenuProfile();openPanel('profile');toast(`${profile.name} is the main profile now.`);};
 // Two presses, the way deleting a course asks: a profile's history cannot be
 // brought back.
 if($('profileDelete'))$('profileDelete').onclick=()=>{
  const el=$('profileDelete');
  if(el.dataset.armed!==profile.id){el.dataset.armed=profile.id;el.textContent=`Remove ${profile.name} and their history? Press again`;return;}
  try{deleteProfile(profiles,profile.id);viewingProfile=profiles.main;openPanel('profile');toast(`${profile.name} has been removed from this device.`);}catch(e){fail(e);}
 };
 if($('profileNameSave')){
  const commit=()=>{try{const before=profile.name;renameProfile(profiles,profile.id,$('profileNameInput').value);followRename(profile,before);renamingProfile=false;openPanel('profile');toast(`${before} is ${profile.name} now.`);}catch(e){fail(e);}};
  $('profileNameSave').onclick=commit;
  requestAnimationFrame(()=>{const el=$('profileNameInput');if(el){el.focus();el.select();}});
  $('profileNameInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit();}if(e.key==='Escape'){renamingProfile=false;openPanel('profile');}};
 }
}
// THE 1.0 HUB'S OWN BLOCKS (ui-profile-hub.js sorts the rest of the page into
// its tabs): how long they have played, the overview's eight numbers, last
// three rounds and next unlock, and the locker's view of what is worn.
function hubBlocks(profile,s,lv){
 const tiles=overviewTiles(s,scoreText).map(t=>`<div class="ph-tile"><strong>${escape(t.value)}${t.unit?` <small>${t.unit}</small>`:''}</strong><span>${t.label}</span></div>`).join('');
 const recent=s.history.slice(0,3).map(r=>{const t=roundTotals(r),of=r.endless?`ENDLESS · ${t.played}`:`${profileWhen(r.started).toUpperCase()} · ${r.holes}`;
  return `<div class="ph-round"><span class="ph-round-pic" data-biome="${escape(r.course?.settings?.biome||'')}"></span><span class="ph-round-what"><strong>${escape((r.course?.name||'A course').toUpperCase())}</strong><small>${escape(of)}</small></span><b>${escape(toParText(t.rel))}</b></div>`;}).join('');
 const next=unlocksBetween(lv.level,lv.level+100)[0],share=lv.need?Math.min(1,lv.into/lv.need):0;
 const unlock=next?`<div class="ph-next"><span class="ph-next-what"><small>NEXT UNLOCK · LV ${next.level}</small><strong>${escape(next.name.toUpperCase())} ${escape((KIND_NAMES[next.kind]||next.kind).toUpperCase())}</strong></span><i class="level-bar"><b style="width:${(share*100).toFixed(1)}%"></b></i><small>${next.level===lv.level+1?`${(lv.need-lv.into).toLocaleString()} XP TO GO`:`LEVEL ${next.level}`}</small></div>`:'';
 const look=looksOf(profile),worn=(kind,id)=>escape((reward(kind,id)?.name||'—').toUpperCase());
 const preview=`<div class="ph-preview"><div class="ph-who">${ballAvatar(profile,'ph-ball')}<span><strong>${escape(profile.name.toUpperCase())}</strong><small>${escape((titleName(look.title)||badgeName(lv.level)).toUpperCase())} · LV ${lv.level}</small></span></div>`
  +`<div class="ph-tracer">${tracerPreview(look.tracer)}</div>`
  +[['BALL','ball',look.ball],['FRAME','frame',look.frame],['TRACER','tracer',look.tracer],['METER','skin',look.skin]].map(([k,kind,id])=>`<div class="ph-worn"><span>${k}</span><b>${worn(kind,id)}</b></div>`).join('')+`</div>`;
 return `<div class="ph-since"><small>PLAYING SINCE ${escape(profileWhen(s.created).toUpperCase()||'TODAY')}</small><strong>${s.roundsPlayed} ROUND${s.roundsPlayed===1?'':'S'} · ${s.holes} HOLE${s.holes===1?'':'S'}</strong></div>`
  +`<div class="ph-overview"><div class="ph-tiles">${tiles}</div><h4>RECENT ROUNDS</h4>${recent?`<div class="ph-rounds">${recent}</div>`:'<p class="note">No rounds yet. Finish a hole and it shows up here.</p>'}${unlock}</div>`
  +preview;
}
// A PICTURE OF A COURSE, until there is a real one: a panel in its
// landscape's two colours, named (the 1.0 saved courses shelf). Hidden
// outside the 1.0 sheets.
const coursePic=(biome,id)=>{const b=BIOMES[biome],ui=b?.ui||{};return `<span class="course-pic"${id?` data-course="${escape(id)}"`:''} style="--p1:${ui.a1||'#4ade80'};--p2:${ui.a2||'#166534'}" aria-hidden="true"><span>${escape((b?.name||biome||'').toUpperCase())}</span></span>`;};
// A RENAMED PROFILE IS RENAMED EVERYWHERE IT IS PLAYING: in the round on screen,
// in a round waiting behind Continue, and in an open group editor. A golfer is
// that profile by id, or -- in a save from before ids -- by the old name.
function followRename(profile,from){
 const mine=p=>p.profile===profile.id||(!p.profile&&sameGolfer(p.name,from));
 for(const r of [round,pendingRound])if(r)for(const p of r.players)if(mine(p)){p.name=profile.name;p.profile=profile.id;}
 if(groupDraft)for(const p of groupDraft)if(p.profile===profile.id)p.name=profile.name;
 useMainProfile();profileSynced='';updateMenuProfile();
}
// The tile says which week, which landscape, and the main golfer's best on it.
// The challenges tile says how many there are and the main golfer's medals.
function updateMenuChallenges(){
 const el=$('menuChallengesNote');if(!el)return;
 const m=mainProfile(profiles)?.medals||{},have=Object.values(m).reduce((a,b)=>a+b,0);
 el.textContent=`This week: ${challengeDef(weeklyChallenge().id).name} · ${have} of ${MEDAL_TOTAL} medals`;
}
function updateMenuWeekly(){
 updateMenuChallenges();
 const el=$('menuWeeklyNote');if(!el)return;
 const w=isoWeek(),s=weeklySettings(),best=weeklyScore(mainProfile(profiles)?.weekly?.[weekKey()]);
 el.textContent=`Week ${w.week} · ${BIOMES[s.biome]?.name||s.biome} · stroke play${best?` · your best ${best}`:''}`;
}
function updateMenuProfile(){
 updateMenuWeekly();drawMenuCard();
 const note=$('menuProfileNote'),m=mainProfile(profiles);if(!note)return;
 if(!m){note.textContent='Stats, rounds, handicap';return;}
 const h=profileSummary(m).handicap,others=profiles.profiles.length-1;
 note.textContent=(h.index===null?`${m.name} · stats and rounds`:`${m.name} · sim handicap ${hcpText(h.index)}`)+(others?` · +${others} player${others===1?'':'s'}`:'');
}
// THE MAIN MENU'S GOLFER CARD (phase 3): the main golfer's ball in its frame,
// name, title and level, how far into the level, and the challenge of the
// week. Nothing without a profile.
function drawMenuCard(){
 const el=$('menuCard');if(!el)return;
 const m=mainProfile(profiles);if(!m){el.hidden=true;return;}
 const l=looksOf(m),lv=levelOf(m.xp),wk=weeklyChallenge(),def=wk?challengeDef(wk.id):null;
 const title=titleName(l.title)||badgeName(lv.level),share=lv.need?Math.min(1,lv.into/lv.need):0;
 el.hidden=false;
 el.innerHTML=`<div class="rh-mc-top"><span class="rh-mc-pic">${framedPicture(l.ball,l.frame,'rh-ballpic')}</span><div><strong>${escape(m.name.toUpperCase())}</strong><small>${escape(title.toUpperCase())} <b>LV ${lv.level}</b></small></div></div>`
  +`<div class="rh-mc-xp"><div><span>LEVEL ${lv.level}</span><span>${lv.into.toLocaleString()} / ${lv.need.toLocaleString()} XP</span></div><i><b style="width:${(share*100).toFixed(1)}%"></b></i></div>`
  +(def?`<button type="button" class="rh-mc-week" id="menuWeekCard" aria-label="Challenge of the week: ${escape(def.name||'')}. Open it"><small>CHALLENGE OF THE WEEK</small><strong>${escape(String(def.name||'').toUpperCase())}</strong></button>`:'');
 // The week's card is a way in, not a label (UI/UX pass, 21 October 2026).
 if($('menuWeekCard'))$('menuWeekCard').onclick=()=>{if(flight)return;challengeSetup=true;openPanel('round');};
}
// "REPLAY THIS COURSE": the same ground, a fresh card. A course comes back from
// the settings it was grown from, an endless run from its seed; the group and
// the format are whatever is set up now, the same as playing a saved course.
function replayFromHistory(profile,id){
 const e=profile?.rounds.find(r=>r.id===id);if(!e)return;
 if(flight){toast('Finish the current shot first.');return;}
 const name=e.course?.name||'that course';
 if(e.endless){
  if(!e.course?.seed){toast('That run did not keep its seed, so it cannot be grown again.');return;}
  startEndless({players:round.players,tee:e.tee||round.tee},e.course.seed).then(()=>toast(`Replaying “${name}”.`));
  return;
 }
 let grown;
 try{grown=courseSettings(validateSettings(migrateSettings(e.course?.settings||{},e.course?.schema||SCHEMA_VERSION)));}
 catch{toast('That course cannot be rebuilt by this version of Fairway.');return;}
 startRoundOn(grown,{players:round.players,mode:round.mode,tee:e.tee||round.tee},name).then(()=>toast(`Replaying “${name}”.`));
}
// RESTORING A BACKUP. One hidden file input serves the profile page and the
// welcome; `importProfiles` does the merging and says what it did.
function pickBackup(done,failed){
 const input=$('profilesFile');input.value='';
 input.onchange=async()=>{
  const file=input.files?.[0];if(!file)return;
  try{
   const placeholder=Round.defaultPlayer.name,r=importProfiles(profiles,await file.text());
   const hadMain=!!mainProfile(profiles);profiles=r.store;
   // On a first visit the placeholder golfer becomes the restored main
   // profile, exactly as a typed name would have.
   if(!hadMain){const m=mainProfile(profiles);for(const g of [round,pendingRound])if(g)for(const p of g.players)if(!p.profile&&sameGolfer(p.name,placeholder)){p.name=m.name;p.profile=m.id;}}
   useMainProfile();updateMenuProfile();profileSynced='';done(r);
  }catch(e){failed(e);}
 };
 input.click();
}
const restoreSummary=r=>{
 const parts=[];
 if(r.added.length)parts.push(`added ${r.added.join(', ')}`);
 if(r.updated.length)parts.push(`brought ${r.updated.join(', ')} up to date`);
 if(r.kept.length)parts.push(`kept the newer ${r.kept.join(', ')} already here`);
 return parts.length?`Restored: ${parts.join('; ')}.`:'Nothing new in that backup.';
};
// THE FIRST-LOAD WELCOME. Shown whenever this browser has no profiles, over the
// menu, and gone only once a name has been given. That first name is the main
// profile, and it takes over the placeholder golfer every round starts with.
function showWelcome(){
 const box=$('welcome');box.hidden=false;$('welcomeError').textContent='';
 requestAnimationFrame(()=>$('welcomeName').focus());
 $('welcomeRestore').onclick=()=>pickBackup(r=>{box.hidden=true;toast(restoreSummary(r));$('menuPlay').focus();},e=>{$('welcomeError').textContent=e.message;});
 $('welcomeForm').onsubmit=e=>{
  e.preventDefault();
  try{
   const placeholder=Round.defaultPlayer.name,made=addProfile(profiles,$('welcomeName').value);
   profiles=made.store;
   for(const r of [round,pendingRound])if(r)for(const p of r.players)if(!p.profile&&sameGolfer(p.name,placeholder)){p.name=made.profile.name;p.profile=made.profile.id;}
   useMainProfile();updateMenuProfile();
   box.hidden=true;
   toast(`Welcome, ${made.profile.name}. Your stats start with your next shot.`);
   $('menuContinue').hidden?$('menuPlay').focus():$('menuContinue').focus();
  }catch(err){$('welcomeError').textContent=err.message;}
 };
}
const DELETE_ARM_MS=3000;
function renderPanel(name,content){
 // #drawerContent outlives every sheet, so the marks a 1.0 layout leaves on it
 // (lb-root, sx-root, st-root...) are cleared before the next sheet draws: Help
 // once opened blank after Play, under Play's rule hiding the old sections.
 for(const c of [...content.classList])if(c.endsWith('-root'))content.classList.remove(c);
 if(name==='profile'){renderProfile(content);return;}
 if(name==='challenge'){renderChallengeResult(content);return;}
 if(name==='tour'){renderTourHub(content);return;}
 if(name==='online'){renderOnline(content);return;}
 if(name==='library'){
  // The box is pre-filled with the name this course is ALREADY going by on the
  // card, so saving it keeps calling it the same thing. It used to offer the
  // biome's own title -- every midwest course anybody built was "Prairie Run".
  const courses=listCourses(),suggestion=playingCourseName(),savable=savableCourse();
  // A card in its normal state, or as an edit row while it is being renamed.
  // Renaming re-renders the panel rather than mutating the card in place, which
  // is how every other list action here works; the tab you were on is kept.
  const card=c=>renamingCourse===c.id
   ?`<div class="course-card"><label class="field course-rename">Rename this course<input id="renameCourseInput" maxlength="${MAX_NAME}" value="${escape(c.name)}"></label><div class="course-actions"><button class="secondary" data-rename-save="${c.id}">Save name</button><button class="secondary" data-rename-cancel="1">Cancel</button></div></div>`
   :`<div class="course-card">${coursePic(c.settings.biome,c.id)}<div class="course-meta"><strong>${escape(c.name)}</strong><span>${c.settings.holes} holes · ${escape(BIOMES[c.settings.biome]?.name||c.settings.biome)} · ${Math.round(c.settings.courseYards)} yd · seed ${escape(c.settings.seed)}</span>${c.generator!==GENERATOR_VERSION?'<em class="course-flag">Built by a different generator — its landscape may not match how it was designed.</em>':''}</div><div class="course-actions">${[['play','play','Play'],['rename','pencil','Rename'],['share','copy','Copy code'],['file','file-down','Save as file'],['remove','trash-2','Delete']].map(([k,ic,w])=>`<button type="button" data-${k}="${c.id}" title="${w}" aria-label="${w} ${escape(c.name)}"><i data-lucide="${ic}"></i><span>${w}</span></button>`).join('')}</div></div>`;
  content.innerHTML=`<p>A course keeps only its landscape: who plays, the format and the tees are chosen when you play.</p>
  <p class="field-error" id="libraryError"></p>
  <h3>Your courses</h3>
  <div class="course-list">${courses.map(card).join('')}</div>${courses.length?'':'<p class="note lib-empty">Nothing saved yet. Shape one in Course studio, or import a code a friend sent you.</p>'}
  <label class="field" id="shareBlock" hidden>Share this code<textarea id="shareCode" rows="3" readonly></textarea></label>
  <h3>Save a course</h3>
  ${savable.why
   ?`<p class="note">${savable.why}</p>${appMode==='play'||appMode==='menu'?'<button class="secondary" id="libraryStudio"><i data-lucide="mountain"></i> Open Course studio</button>':''}`
   :`<label class="field">Name this course<input id="courseName" maxlength="${MAX_NAME}" value="${escape(suggestion)}"></label>
  <button class="primary" id="saveCourse"><i data-lucide="bookmark"></i> ${savable.label}</button>`}
  <h3>Import &amp; export</h3>
  <div class="code-import">
   <label class="field">Course code<textarea id="courseCode" rows="3" placeholder="FW1.…"></textarea></label>
   <button class="secondary" id="importCourseCode">Import this code</button>
  </div>
  <p class="note">A code is one course as text, short enough to paste into a message. Save as file, on a course, keeps its picture too: send the file, and open it here or drop it on this screen. Export every course makes one file of your whole library, for a backup or another computer.</p>
  <button class="secondary" id="exportCourses"><i data-lucide="download"></i> Export every course to a file</button>
  <button class="secondary" id="importCourses"><i data-lucide="upload"></i> Import courses from a file</button>
  <input id="courseFile" type="file" accept=".fairway,.json,application/json,application/zip" hidden>`;
  const fail=e=>{$('libraryError').textContent=e.message;};
  if($('saveCourse'))$('saveCourse').onclick=()=>{try{$('libraryError').textContent='';const rec=saveCourse({name:$('courseName').value,settings});openPanel('library');toast(`Saved “${rec.name}”.`);}catch(e){fail(e);}};
  if($('libraryStudio'))$('libraryStudio').onclick=()=>{closePanel();openStudioSetup();};
  // Renaming. The input is focused and selected because the only reason to be
  // here is to replace what is in it.
  content.querySelectorAll('[data-rename]').forEach(b=>b.onclick=()=>{renamingCourse=b.dataset.rename;openPanel('library');});
  content.querySelectorAll('[data-rename-cancel]').forEach(b=>b.onclick=()=>{renamingCourse=null;openPanel('library');});
  content.querySelectorAll('[data-rename-save]').forEach(b=>b.onclick=()=>{
   try{renameCourse(b.dataset.renameSave,$('renameCourseInput').value);renamingCourse=null;openPanel('library');toast('Course renamed.');}
   catch(e){fail(e);}
  });
  // FOCUS AFTER LAYOUT, not here. `groupPanelContent` runs once this render
  // returns and rebuilds the panel by emptying the root and re-appending its
  // sections -- which blurs whatever was focused, so focusing now does nothing.
  if($('renameCourseInput')){requestAnimationFrame(()=>{const el=$('renameCourseInput');if(el){el.focus();el.select();}});
   $('renameCourseInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();content.querySelector('[data-rename-save]')?.click();}if(e.key==='Escape'){renamingCourse=null;openPanel('library');}};}
  $('importCourseCode').onclick=()=>{try{$('libraryError').textContent='';
   // A friend's challenge pasted here is taken where it belongs (rival.js).
   if(isRivalCode($('courseCode').value)){const r=saveRival($('courseCode').value);openFriendSetup(r.id);toast(`That is ${r.name}’s challenge: ${r.course}.`);return;}
  const rec=importCourse($('courseCode').value);const saved=saveCourse(rec);openPanel('library');toast(`Imported “${saved.name}”.`);}catch(e){fail(e);}};
  // DELETE ASKS TWICE (20 October 2026): now a small icon on the card, beside
  // Play, it is easy to hit by mistake, and a deleted course is gone. The first
  // press arms it for DELETE_ARM_MS (PLACED), the second deletes.
  content.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
   if(b.dataset.armed!=='1'){b.dataset.armed='1';b.title='Press again to delete';toast(`Press delete again to remove “${findCourse(b.dataset.remove)?.name||'this course'}”.`);setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.title='Delete';}},DELETE_ARM_MS);return;}
   deleteCourse(b.dataset.remove);pictureStore.remove(b.dataset.remove);coursePics.delete(b.dataset.remove);openPanel('library');toast('Course deleted.');});
  // ONE COURSE AS A FILE, WITH ITS PICTURE (the 1.0 polish, course-file.js):
  // `<name>.fairway`, opened by Import courses from a file or dropped here.
  content.querySelectorAll('[data-file]').forEach(b=>b.onclick=async()=>{const c=findCourse(b.dataset.file);if(!c)return;
   // A built course leaves as the file it came in as (its land, its outlines).
   if(c.built){const bytes=await builtStore.bytes(c.built);if(!bytes){toast('This built course’s file is no longer on this device.');return;}download(courseFileName(c.name),bytes,'application/zip');toast(`Saved “${c.name}” as a file.`);return;}
   const pic=coursePics.get(c.id)??await pictureStore.get(c.id);download(courseFileName(c.name),courseFile(c,pic),'application/json');toast(`Saved “${c.name}” as a file${pic?', with its picture':''}.`);});
  content.querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{const c=findCourse(b.dataset.share);if(!c)return;let code;try{code=exportCourse(c);}catch(e){toast(e.message);return;}$('shareBlock').hidden=false;$('shareCode').value=code;$('shareCode').focus();$('shareCode').select();if(await copyText(code))toast('Course code copied.');else toast('Course code ready — copy it from the box.');});
  content.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{
   const c=findCourse(b.dataset.play);if(!c)return;
   if(flight){toast('Finish the current shot first.');return;}
   startRoundOn(c.settings,{players:round.players,mode:round.mode,tee:round.tee},c.name).then(()=>toast(`Now playing “${c.name}”.`));
  });
  // THE WHOLE LIBRARY, as one file. Codes move a course between people; a file
  // moves a collection between machines, which is the backup case codes are a
  // bad fit for -- one code per course, pasted one at a time.
  $('exportCourses').onclick=()=>{
   const all=listCourses();
   if(!all.length){fail(Error('There are no saved courses to export.'));return;}
   download('fairway-courses.json',JSON.stringify({kind:'fairway-courses',version:1,generator:GENERATOR_VERSION,courses:all},null,2),'application/json');
   toast(`Exported ${all.length} course${all.length===1?'':'s'}.`);
  };
  $('importCourses').onclick=()=>$('courseFile').click();
  // A course file dropped anywhere on this screen opens as if chosen.
  content.ondragover=e=>{if([...(e.dataTransfer?.types||[])].includes('Files'))e.preventDefault();};
  content.ondrop=e=>{const files=e.dataTransfer?.files;if(!files?.length)return;e.preventDefault();$('courseFile').files=files;$('courseFile').onchange();};
  $('courseFile').onchange=async()=>{
   try{
    $('libraryError').textContent='';
    const f=$('courseFile').files[0];
    // A BUILT course (Fairway Course Builder): a ZIP of its land, outlines and
    // trees, kept by its hash (built-store.js), its record in the library.
    // The same file opened again is the course already here (by its hash),
    // not a second copy of it (until 1 November 2026 each open added one).
    if(f){const head=new Uint8Array(await f.slice(0,4).arrayBuffer());if(isBuiltFile(head)){
     if(f.size>1e9)throw Error(`That file is ${(f.size/1e6).toFixed(0)} MB, too large to open.`);
     const {hash,doc,kept}=await builtStore.put(new Uint8Array(await f.arrayBuffer()));
     const had=listCourses().find(c=>c.built===hash);
     if(had){openPanel('library');toast(`“${had.name}” is already in Saved courses.`);return;}
     const saved=saveCourse({name:doc.name,settings:{biome:doc.landscape,holes:doc.holes.length},built:hash});
     if(doc.picture&&pictureOk(doc.picture)){coursePics.set(saved.id,doc.picture);pictureStore.put(saved.id,doc.picture);}
     openPanel('library');toast(`Opened “${saved.name}”, built in the course builder${kept?'':' (kept for this visit only: this browser will not store it)'}.`);return;}}
    if(!f||f.size>2000000)throw Error('Choose a Fairway course file smaller than 2 MB.');
    const text=await f.text();
    // One course with its picture (course-file.js) rather than a library.
    if(/"kind"[ \t\r\n]*:[ \t\r\n]*"fairway-course"/.test(text)){const r=readCourseFile(text);const saved=saveCourse({name:r.name,settings:r.settings,generator:r.generator});
     if(r.picture){coursePics.set(saved.id,r.picture);pictureStore.put(saved.id,r.picture);}openPanel('library');toast(`Opened “${saved.name}”${r.picture?' with its picture':''}.`);return;}
    let d;try{d=JSON.parse(text);}catch{throw Error('That file does not hold Fairway courses.');}
    const list=Array.isArray(d)?d:Array.isArray(d?.courses)?d.courses:null;
    if(!list)throw Error('That file does not hold Fairway courses.');
    // ADDED, never replacing. An import that wiped the library would be an
    // unrecoverable mistake made with one click on the wrong file.
    //
    // But additive alone meant re-importing the same backup doubled the library,
    // with no rename to sort it out afterwards. A course whose NAME and
    // GENERATION SETTINGS both already match one you have is the same course, so
    // it is counted and skipped. Settings rather than id: an exported course
    // that has been round-tripped or shared has a different id and is still the
    // same landscape. Name too, because the same landscape saved twice under two
    // names is two courses as far as the player is concerned.
    // One string per course, name and landscape together. A JSON array rather
     // than a joined string so no separator has to be chosen that a course name
     // could never contain -- names are free text.
    const key=(name,settings)=>JSON.stringify([String(name).trim(),courseSettings(validateSettings(settings))]);
    const have=new Set(listCourses().map(c=>key(c.name,c.settings)));
    let added=0,skipped=0,already=0;
    for(const c of list){
     try{
      // Checked BEFORE saving, not saved and un-saved: a duplicate must not
      // spend a slot against the 200-course cap on its way to being removed.
      // `validateSettings` throwing here is the same "cannot be read" case the
      // save itself would have raised.
      const k=key(c?.name,c?.settings||{});
      if(have.has(k)){already++;continue;}
      saveCourse({name:c?.name,settings:c?.settings,generator:c?.generator});
      have.add(k);added++;
     }
     catch{skipped++;}
    }
    if(!added&&!already)throw Error('No course in that file could be read.');
    openPanel('library');
    // "Imported 0 courses; 1 you already had" is a sentence about nothing. When
    // the file brought nothing new, say that instead of counting to zero.
    toast(added
     ?`Imported ${added} course${added===1?'':'s'}${already?`; ${already} you already had`:''}${skipped?`; ${skipped} could not be read`:''}.`
     :`Nothing new — you already have ${already===1?'that course':`all ${already} of those courses`}${skipped?`; ${skipped} could not be read`:''}.`);
   }catch(e){fail(e);}
   finally{$('courseFile').value='';}
  };
 }else if(['bag','flight','putting','shotdata'].includes(name)){openPlaySettings(name,content);
 }else if(name==='course'){
  studioBiome=settings.biome;
  // The whole studio panel is rendered from the schema: groups, order, labels,
  // bounds, units and help text. Only the handful of controls that are not a
  // plain slider are written out by hand.
  const hint=k=>`<button type="button" class="hint" data-tip="${k}" aria-expanded="false" aria-controls="tip-${k}" aria-label="What ${FIELD[k].label} changes">i</button>`;
  // THE i GOES WITH ITS NAME (the owner, 18 October 2026): the setting's name and
  // its i are one piece, so the i sits right after the words in every kind of
  // row. Loose, the i was a row item of its own and landed mid-row in a list
  // row and beside the slider in a slider row. (PROJECT_HANDOFF *Info icons*.)
  const named=(text,k)=>`<span class="field-name">${text}${hint(k)}</span>`;
  const tip=k=>`<p class="tip" id="tip-${k}" hidden>${escape(FIELD[k].tip)}</p>`;
  // Every kind the schema can hold renders here. Naming one toggle as a special
  // case is how `residentialOB` shipped as a 0-100 slider that nothing read.
  // `short` is the label to SHOW when the control sits in a box that already
  // names the thing -- "Frequency" under a box headed Ponds rather than "Pond
  // frequency". It is display only: `f.label` stays the accessible name on both
  // the range input and the `i` button, because "What Frequency changes" and a
  // slider announced as "Minimum" are no use to anyone reading by ear.
  //
  // Passed in rather than read off the field, so a short label can only ever
  // appear underneath a heading that supplies its missing noun. Move a field
  // out of its box and it goes back to saying what it is.
  const control=(k,short)=>{const f=FIELD[k],text=short&&f.short?f.short:f.label;
   if(f.kind==='toggle')return `<label class="toggle"><input id="${k}" type="checkbox" ${settings[k]?'checked':''}> ${named(text,k)}</label>`;
   // THE COURSE LAYOUT (piece 6, part 6, step 3): the drawing kept in a hidden input, so the
   // change list and applyStudioSettings read it as they read every control; a thumbnail or
   // "Not drawn"; Draw layout opens the drawing screen (layout-draw-ui.js), Clear empties it. Under
   // them, once a drawn course is grown, how it followed the drawing (layout-drawing.js
   // `followSummary`, from the world's `drawFollow`).
   if(f.kind==='drawing'){const v=settings[k]||'',w=course?.world,said=v&&w?.drawFollow&&w.settings?.layoutDrawing===v?followSummary(w.drawFollow):'';
    return `<div class="field layout-draw-field">${named(text,k)}<input type="hidden" id="${k}" value="${escape(v)}"><canvas class="layout-thumb" id="${k}Thumb" width="160" height="160" style="width:80px;height:80px;display:block;margin:4px 0" ${v?'':'hidden'}></canvas><p class="choice-note" id="${k}None" ${v?'hidden':''}>Not drawn: the land decides</p><div class="split"><button type="button" class="secondary" id="${k}Draw">Draw layout</button><button type="button" class="secondary" id="${k}Clear">Clear</button></div><p class="choice-note" id="${k}Follow" aria-live="polite" ${said?'':'hidden'}>${escape(said)}</p></div>`;}
   // A choice is a list, not a slider. Without this branch a choice field with no
   // bespoke renderer above fell through to the range control below and came out
   // as a slider with no min, no max and a word where its value should be.
   if(f.kind==='choice')return `<label class="field">${named(text,k)}<select id="${k}">${f.options.map(o=>`<option value="${o}" ${String(settings[k])===String(o)?'selected':''}>${escape(String(f.names?.[o]??o))}</option>`).join('')}</select></label>${f.describe?`<p class="choice-note" id="${k}Note" aria-live="polite">${escape(f.describe[settings[k]]||'')}</p>`:''}`;
   // A field with `warn` in the schema turns red past its threshold, and says
   // why in a bubble that pops out over the panel when the slider is let go
   // (wired below, after the panel is drawn). Opening the panel on a value
   // already past it shows the red alone.
   const warned=f.warn&&settings[k]>f.warn.above;
   return `<label class="field${f.warn?' warns':''}${warned?' danger':''}">${named(text,k)}<output id="${k}Value">${settings[k]}${f.unit||''}</output><input type="range" id="${k}" aria-label="${f.label}" min="${bound(f.min,settings)}" max="${bound(f.max,settings)}" value="${settings[k]}" step="${f.step||1}" data-unit="${f.unit||''}">${f.warn?`<span class="warn-note" id="warn-${k}" role="status" hidden>${escape(f.warn.text)}</span>`:''}</label>`;};
  const holes=settings.holes===18?18:9;
  const custom={
   holes:()=>`<label class="field">${named(FIELD.holes.label,'holes')}<select id="courseHoles"><option value="9" ${holes===9?'selected':''}>9 holes</option><option value="18" ${holes===18?'selected':''}>18 holes</option></select></label>`,
   // ONE BOX. The slider set a number, a second field set the same number
   // again, and a third element reported what that number produced -- three
   // controls for one decision, with the answer furthest from the hand that
   // was moving. Length, exact yardage and the card it makes are one group
   // now, and the card is the whole card rather than a par count.
   courseYards:()=>`<div class="course-plan" id="coursePlan" aria-live="polite">
    <div class="plan-summary" id="planSummary"></div>
    ${`<label class="field plan-slider">${named(FIELD.courseYards.label,'courseYards')}<output id="courseYardsValue">${settings.courseYards} yd</output><input type="range" id="courseYards" aria-label="${FIELD.courseYards.label}" min="${holes*110}" max="${holes*470}" value="${settings.courseYards}" step="10" data-unit=" yd"></label>
    <label class="field plan-exact">Exact yardage<input type="number" id="courseYardsNumber" min="${holes*110}" max="${holes*470}" step="10" value="${settings.courseYards}"></label>`}
    <div class="plan-card-wrap"><table class="plan-card" id="planCard"></table></div>
   </div>`,
   seed:()=>`<label class="field">${named(FIELD.seed.label,'seed')}<input id="seed" maxlength="50" value="${escape(settings.seed)}"></label><button class="secondary field-action" id="randomSeed"><i data-lucide="shuffle"></i> Surprise me</button>`,
   biome:()=>`<p class="control-label">${named(FIELD.biome.label,'biome')}</p><div class="option-grid">${seasonalBiomes(studioBiome).map(([key,b])=>`<button class="option ${studioBiome===key?'active':''}" data-biome="${key}"><span class="swatch" style="--swatch:${b.rough}"></span>${b.name}</button>`).join('')}</div>`,
  };
  // FIELDS THAT ARE ONE DECISION GO IN ONE BOX. The panel renders a card per
  // schema entry, which is right for most of them and wrong wherever a control
  // means nothing without its neighbours: a house setback is not something you
  // reason about with the houses toggle three cards away, and a wind speed
  // without its direction is half a sentence.
  //
  // Declared here rather than as a `group` key on the schema. Grouping is a
  // fact about THIS PANEL's layout; the schema is also read by validation,
  // migration, the world rebuild key and the save format, and none of those
  // care how the controls are boxed.
  // THIS PANEL HAS NO REGENERATE OF ITS OWN. It used to end with one, emitted
  // after every category -- which put it in whichever section came last, so it
  // turned up at the bottom of the Weather tab looking like a weather control.
  // It called `regenerateStudio()`, which is exactly what the studio bar's own
  // Regenerate already calls, and the bar is on screen whenever this panel can
  // be opened: both ways in here are studio-only, `enterStudio` and the bar's
  // own Settings button. So it was a duplicate in the wrong place.
  //
  // What is left is one verb each way round. "Grow this landscape" STARTS a
  // studio and only appears during setup, pinned to the panel's lead by
  // `data-panel-action` so it cannot fall into a tab. Once there is a
  // landscape, regenerating it is the bar's job.
  const FIELD_GROUPS=[
   // A label only where the box needs naming. "Houses" earns one: it holds a
   // toggle, two sliders and a second toggle whose labels do not otherwise say
   // they belong together. (The Wind box, speed and direction, went with
   // schema 49: the wind is a round's, not a course's; piece 2, step C6.)
   {category:'scenery',label:'Houses',keys:['homes','homeDensity','homeSetback','residentialOB']},
   // One box per water feature. Two of these boxes hold settings that serve
   // TWO features rather than one, and they are separate for that reason: the
   // depth range is read identically by ponds and by lakes, and the channel
   // depth and meander are read by rivers and creeks alike. Folding either into
   // a feature's own box would say it belonged to that feature, which is the
   // thing this layout is supposed to stop.
   {category:'water',label:'Ponds',keys:['water','pondSize']},
   {category:'water',label:'Lakes',keys:['lakes','lakeSize']},
   {category:'water',label:'Depth of ponds and lakes',keys:['waterMin','waterMax']},
   {category:'water',label:'Rivers',keys:['rivers','riverWidth']},
   {category:'water',label:'Creeks',keys:['creeks','creekWidth']},
   {category:'water',label:'Rivers and creeks shape',keys:['streamDepth','streamBends']},
  ];
  const one=(k,short)=>(custom[k]?custom[k]():control(k,short))+tip(k);
  // THE FINE SETTINGS (the 1.0 polish, studio round 3; PLACED): what shapes a
  // course's detail rather than its character, folded under More settings in
  // their menu. A group folds whole, by its first member (the depth of ponds
  // and lakes; the rivers' and creeks' shape). The landscape, holes, length,
  // seed, the land's character, fairways, greens, bunkers, water and
  // trees stay in view.
  const STUDIO_MORE=new Set(['spacing','doglegAngle','doglegPosition','blindTees','falseFronts','raisedGreens','sunkenGreens','pinDay','bunkerGap','waterMin','streamDepth','fairwayFeature','greenTrees']);
  const group=([key,label,note])=>{
   const boxes=FIELD_GROUPS.filter(g=>g.category===key),taken=new Set(boxes.flatMap(g=>g.keys));
   // THE LANDSCAPE FIRST (the 1.0 polish, studio round 1): the studio says
   // "choose the landscape you want, then grow it", so its pictures lead the
   // first menu; the rest keep the schema's order.
   const lead=key==='course'?['biome']:[],rank=k=>{const i=lead.indexOf(k);return i<0?lead.length:i;};
   // A heading with nothing under it is left out.
   const members=SETTINGS.filter(f=>f.category===key).sort((a,b)=>rank(a.key)-rank(b.key));
   const main=[],more=[];
   for(const f of members){
    let html;
    if(!taken.has(f.key))html=one(f.key);
    else{
     // A group is drawn at the position of its FIRST member, so the order the
     // schema states is still the order on screen and nothing jumps about.
     const box=boxes.find(g=>g.keys[0]===f.key);
     html=box?`<div class="control-group">${box.label?`<p class="group-label">${box.label}</p>`:''}${box.keys.map(k=>one(k,!!box.label)).join('')}</div>`:'';
    }
    if(html)(STUDIO_MORE.has(f.key)?more:main).push(html);
   }
   // The fine settings folded under More settings (the 1.0 polish, studio
   // round 3, G3): still one press away, never removed.
   const fold=more.length?`<details class="sd-more"><summary>More settings · ${more.length}</summary>${more.join('')}</details>`:'';
   if(!main.length&&!more.length)return '';
   return `<h3>${label}</h3>${note?`<p class="research-label">${note}</p>`:''}${main.join('')}${fold}`;
  };
  // ONE SCREEN, from the menu or in the studio (round 13): the same words and
  // the same Grow this landscape (R) -- in the studio it regrows this one.
  content.innerHTML=`<p>${studioSetup?'Choose the landscape you want, then grow it. Nothing is built until you say so.':'Shape the landscape, then grow it again to see it. Nothing rebuilds on its own, because a course takes a few seconds to grow.'}</p><button class="primary" data-panel-action id="growStudio" aria-label="Grow this landscape"><i data-lucide="mountain"></i> Grow this landscape <kbd>R</kbd></button><div class="split"><button class="secondary" id="openLibrary"><i data-lucide="library"></i> Saved courses</button><button class="secondary" id="toggleTips">Show all descriptions</button></div><p class="field-error" id="studioError"></p>${CATEGORIES.map(group).join('')}`;
  content.querySelectorAll('.hint').forEach(b=>b.onclick=e=>{e.preventDefault();const box=$('tip-'+b.dataset.tip),show=box.hidden;box.hidden=!show;b.setAttribute('aria-expanded',String(show));});
  // Past a field's `warn.above` (the green slope slider, past 75%): red while
  // dragging, then a bubble saying why, and a toast once, when the slider is
  // LET GO. The note used to sit in the field and appear mid-drag: it grew the
  // field, the panel's balanced columns reflowed, and the slider jumped 229 px
  // out from under the cursor (the owner). Shown on release instead, it still
  // reflowed -- the field hopped to another column -- so it floats over the
  // panel now and moves nothing. The colour follows the drag; it changes no
  // size. `change` fires on release for a pointer, and per step for the keys.
  //
  // The bubble covers whatever is under it, so it does not stay: it goes at
  // the next click or tap anywhere, after eight seconds, or when the slider
  // comes back under the line. The red stays as long as the value does.
  for(const f of SETTINGS)if(f.warn&&$(f.key)){
   const el=$(f.key),note=$('warn-'+f.key),field=el.closest('.field');
   let was=Number(el.value)>f.warn.above,timer=null;
   const hide=()=>{note.hidden=true;clearTimeout(timer);document.removeEventListener('pointerdown',away,true);};
   const away=e=>{if(!note.contains(e.target))hide();};
   const show=()=>{
    note.hidden=false;note.classList.remove('above');
    // Below the slider, unless the panel would cut it off there.
    let scroller=document.documentElement;
    for(let n=field.parentElement;n;n=n.parentElement){const o=getComputedStyle(n).overflowY;if(o==='auto'||o==='scroll'){scroller=n;break;}}
    const room=scroller.getBoundingClientRect().bottom-field.getBoundingClientRect().bottom;
    if(room<note.offsetHeight+12)note.classList.add('above');
    clearTimeout(timer);timer=setTimeout(hide,8000);
    // After this pointer's own events, so the release that showed it cannot close it.
    setTimeout(()=>document.addEventListener('pointerdown',away,true),0);
   };
   el.addEventListener('input',()=>field.classList.toggle('danger',Number(el.value)>f.warn.above));
   el.addEventListener('change',()=>{
    const on=Number(el.value)>f.warn.above;
    field.classList.toggle('danger',on);
    if(on)show();else hide();
    if(on&&!was)toast(f.warn.toast);
    was=on;
   });
  }
  let tipsOpen=false;
  $('toggleTips').onclick=()=>{tipsOpen=!tipsOpen;content.querySelectorAll('.tip').forEach(t=>t.hidden=!tipsOpen);content.querySelectorAll('.hint').forEach(b=>b.setAttribute('aria-expanded',String(tipsOpen)));$('toggleTips').innerHTML='<kbd>?</kbd>'+(tipsOpen?'Hide all descriptions':'Show all descriptions');};
  $('openLibrary').onclick=()=>openPanel('library');
  // Setup only: apply what was chosen, then build once and enter the studio.
  // In the studio, regrow: regenerateStudio reads the controls before its first
  // await, so the sheet can close straight after.
  $('growStudio').onclick=()=>{if(studioSetup){if(!applyStudioSettings())return;studioSetup=false;closePanel();enterStudio();}else{regenerateStudio();closePanel();}};
  // Any change to a generation control marks the landscape stale; nothing
  // regenerates on its own, because a rebuild is seconds of frozen tab.
  content.addEventListener('input',markStudioDirty);content.addEventListener('change',markStudioDirty);
  // The sheet wears the colours of the landscape being shaped (round 13).
  document.querySelectorAll('[data-biome]').forEach(b=>b.onclick=()=>{studioBiome=b.dataset.biome;lobbyBiome=studioBiome;applyHudPalette();markStudioDirty();document.querySelectorAll('[data-biome]').forEach(x=>x.classList.toggle('active',x===b));});
  // THE CARD BEFORE THE COURSE. `planScorecard` runs the same hole skeleton
  // the builder runs, over the same seeded stream, so every yardage here is
  // the yardage that gets built -- checked to within the rounding.
  const previewPlan=(syncNumber=true)=>{
   if(syncNumber)$('courseYardsNumber').value=$('courseYards').value;
   // THE WHOLE SETTINGS OBJECT, not just the three fields on screen. The hole
   // skeleton reads doglegs, dogleg angle and turning point, and a card built
   // with the defaults while the studio is set to something else would be
   // quietly wrong about every yardage on a bending hole.
   const p=planScorecard({...settings,holes:Number($('courseHoles').value),
    courseYards:Number($('courseYards').value),seed:$('seed').value});
   const asked=Number($('courseYards').value);
   const n=p.holes.length,half=Math.min(9,n),yd=v=>v.toLocaleString('en-US');
   // Said out loud when the bands cannot reach what was asked for, rather than
   // stretching holes out of shape to make the number come out.
   const short=Math.abs(p.yards-asked)>5
    ? `<em>${asked>p.yards?'longest':'shortest'} this par can play</em>` : '';
   $('planSummary').innerHTML=`<strong>Par ${p.par}</strong><span>${yd(p.yards)} yd</span>`
    +`<span>${p.counts[3]} par 3s · ${p.counts[4]} par 4s · ${p.counts[5]} par 5s</span>`
    +(n>9?`<span>Out ${p.front} · In ${p.back}</span>`:'')+short;
   // Columns as segments, so a nine-hole card shows one total rather than
   // printing Out and Tot with the same number in both.
   const segs=n>9?[[0,9,'Out'],[9,n,'In'],[0,n,'Tot']]:[[0,n,'Tot']];
   const cell=(v,cls='')=>`<td class="${cls}">${v}</td>`;
   const line=(label,each,tot,cls='')=>{
    let out=`<th>${label}</th>`,shown=0;
    for(const [from,to,name] of segs){
     if(name!=='Tot'||segs.length===1)
      for(let i=shown;i<to;i++)out+=cell(each(p.holes[i],i),cls),shown=i+1;
     out+=cell(tot(from,to),'sum');
    }
    return `<tr>${out}</tr>`;
   };
   let html=line('Hole',(_,i)=>i+1,(f,t,)=>segs.find(x=>x[0]===f&&x[1]===t)[2]);
   html=html.replace('<tr>','<tr class="plan-head">');
   html+=line('Par',h=>h.par,(f,t)=>p.holes.slice(f,t).reduce((v,h)=>v+h.par,0));
   for(const tee of p.tees)
    html+=line(`<span class="tee-dot ${tee}"></span>${tee}`,h=>h.tees[tee],
     (f,t)=>yd(p.holes.slice(f,t).reduce((v,h)=>v+h.tees[tee],0)),'yd');
   $('planCard').innerHTML=html;
  };
  if($('courseYardsNumber'))$('courseYardsNumber').oninput=()=>{$('courseYards').value=$('courseYardsNumber').value;$('courseYardsValue').textContent=$('courseYards').value+' yd';previewPlan(false);};
  $('courseYards')?.addEventListener('input',()=>previewPlan());
  $('courseHoles').onchange=()=>{if(!$('courseYards'))return previewPlan();const n=Number($('courseHoles').value),input=$('courseYards'),old=Number(input.min)/110,previous=Number(input.value);input.min=n*110;input.max=n*470;$('courseYardsNumber').min=input.min;$('courseYardsNumber').max=input.max;input.value=Math.round(previous*n/old/10)*10;$('courseYardsValue').textContent=input.value+' yd';previewPlan();};
  $('seed').addEventListener('input',()=>previewPlan());previewPlan();
  for(const id of ['waterMin','waterMax'])$(id)?.addEventListener('input',()=>{if(Number($('waterMin').value)>Number($('waterMax').value)){const other=id==='waterMin'?'waterMax':'waterMin';$(other).value=$(id).value;$(other+'Value').textContent=$(other).value+' m';}});
  $('randomSeed').onclick=()=>{$('seed').value=['WANDER','HORIZON','WILDFLOWER','SOLSTICE'][Math.floor(Math.random()*4)]+'-'+Math.floor(Math.random()*9999);markStudioDirty();previewPlan();};
  // The course layout drawing (piece 6, part 6, step 3). A change is written into the hidden
  // input and announced as a `change`, so it marks the studio stale like any other control; the
  // course regrows, saves and travels in course codes through the ordinary path.
  const layoutIn=$('layoutDrawing');
  if(layoutIn){
   const coast=()=>{const b=BIOMES[studioBiome||settings.biome];return !!(b?.edgeCoast&&!b?.coastal);};
   const thumb=()=>{const has=drawingThumb($('layoutDrawingThumb'),layoutIn.value,{coast:coast()});$('layoutDrawingThumb').hidden=!has;$('layoutDrawingNone').hidden=has;};
   const put=v=>{if(v===layoutIn.value)return;layoutIn.value=v;thumb();$('layoutDrawingFollow').hidden=true;layoutIn.dispatchEvent(new Event('change',{bubbles:true}));};
   thumb();
   $('layoutDrawingDraw').onclick=()=>openLayoutDrawing({value:layoutIn.value,holes:Number($('courseHoles').value)===18?18:9,coast:coast(),onDone:put,onCancel:()=>{}});
   $('layoutDrawingClear').onclick=()=>put('');
  }
}else if(name==='round'&&challengeSetup){
  renderChallengeSetup(content);
 // The friend's challenge, the course of the week and Endless had setup
 // screens of their own until 21 October 2026 (UI/UX pass): each is a kind of
 // round chosen on Play's first step now (the lobby below).
 }else if(name==='round'&&(rangeSetup||rangeMode)){
  // A PRACTICE GROUP, not a round. The course picker, format, tees and putting
  // mode all belong to a round and none of them mean anything on a range, so
  // this branch keeps only the two things that do: who is hitting, and how far
  // away the green is. The ids match the round panel's so `readGroup` works
  // unchanged.
  const live=rangeMode;
  content.innerHTML=`<p>${live
   ? 'Change who is practising. This applies straight away and does not touch the shots already recorded.'
   : 'Set your group and where the green sits, then open the range. Nothing is built until you say so.'}</p>`
   // ROUND 14 (frame c-range2): two steps, Golfers and The range -- where to
   // hit from, the targets, and the last session (ui-lobby.js buildRangeSetup).
   // The range's own settings are kept on the device (range.js), so they are
   // set here before it opens; Hit from is applied once it has.
   +`<section class="rs-golfers"><h3>Who’s playing · 1 to 4</h3><div class="players-list" id="playerRows"></div>`
   +`<p class="note">Each golfer's shots are recorded separately. The card shows who is up; click it to change.</p>`
   +`<p class="field-error" id="roundError"></p></section>`
   +`<section class="rs-range"><div class="rs-col"><p class="note" id="rangeAirLine">${escape(fixedAirLine('range'))}</p><h3>Hit from</h3><div class="rs-hit" role="group" aria-label="Hit from">${[['mats','The mats','Full shots at the greens and flags'],['chip','Short game','Chips and pitches to the short-game green'],['putt','Putting','Putts on a green you shape']].map(([k,t,w])=>`<button type="button" class="rs-hit-pick${rangeSetupHit===k?' on':''}" data-hit="${k}" aria-pressed="${rangeSetupHit===k}"><strong>${t}</strong><small>${w}</small></button>`).join('')}</div>`
   +`<div class="rs-note"><span>The range</span><p>500 yards deep and dead flat, the same every visit, so shots a week apart compare.</p></div></div>`
   +`<div class="rs-col"><h3>Targets</h3>${slider('rangeSetupGreen','Centre green',Math.round(rangeGreenYards(settings)),GREEN_RANGE[0],GREEN_RANGE[1],' yd',5)}`
   +`<label class="field">Slope<select id="rangeSetupSlope" aria-label="Centre green slope">${SLOPES.map(k=>`<option value="${k}"${(rangeGreensPref.centre?.slope??'flat')===k?' selected':''}>${SLOPE_NAMES[k]}</option>`).join('')}</select></label>`
   +`${slider('rangeSetupContour','Contour',rangeGreensPref.centre?.contour??CONTOUR.def??40,CONTOUR.min,CONTOUR.max,'',CONTOUR.step)}`
   +`${slider('rangeSetupLines','Shot lines kept',shotLinePref,0,SHOT_LINE_MAX,'',1)}</div>`
   +`<div class="rs-col"><h3>${rangeShots.length?`This session · ${rangeShots.length} ball${rangeShots.length===1?'':'s'}`:'Last session'}</h3>${rangeShots.length?sessionRows(clubTable(rangeShots)).slice(0,6).map(r=>`<div class="rs-club"><b>${escape(r.club)}</b><span>${r.n}</span><b>${escape(r.carry)}</b><span>${escape(r.spread)}</span></div>`).join(''):'<p class="note">No balls hit yet on this visit.</p>'}`
   +`<div class="rs-note"><span>Save a session</span><p>Every ball is kept. Export the session as a spreadsheet or a PDF from the range controls (R).</p></div></div></section>`
   +`<button class="primary" data-panel-action id="rangeGo">${live?'Apply to this session':'Open the driving range'} <i data-lucide="arrow-right"></i></button>`;
  groupEditor('playerRows',round.players);
  for(const b of content.querySelectorAll('[data-hit]'))b.onclick=()=>{rangeSetupHit=b.dataset.hit;for(const x of content.querySelectorAll('[data-hit]')){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b));}};
  $('rangeGo').onclick=()=>{
   let players;
   try{players=readDraft();}catch(e){$('roundError').textContent=e.message;return;}
   const green=Math.min(GREEN_RANGE[1],Math.max(GREEN_RANGE[0],Number($('rangeSetupGreen').value)||DEFAULT_GREEN_YARDS));
   // The targets: kept on the device, read when the range opens.
   const slope=$('rangeSetupSlope')?.value,contour=Number($('rangeSetupContour')?.value),hit=rangeSetupHit;
   const shape={...(slope?{slope}:{}),...(Number.isFinite(contour)?{contour}:{})};
   shotLinePref=saveShotLines(Number($('rangeSetupLines')?.value??shotLinePref));
   if(live){
    view.setShotHistory?.(visibleTrails());
    if(Object.keys(shape).length&&(shape.slope!==rangeGreensPref.centre?.slope||shape.contour!==rangeGreensPref.centre?.contour))setRangeSetup('centre',shape);
    if(hit!==rangeStation.mode)setRangeStation({mode:hit});
    // APPLIED IN PLACE. Shots already recorded keep the index they were hit
    // under, and the list shows the name recorded with them, so dropping a
    // player never silently swallows their session.
    try{round.setPlayers(players,playTees(course));}
    catch(e){$('roundError').textContent=e.message;return;}
    // `setRangeGreen` on the range because it also remembers the preference for
    // the next visit.
    setRangeGreen(green);
    closePanel();updateHUD();
    toast(`${players.length} ${players.length===1?'golfer':'golfers'} practising.`);
   }else{
    rangeSetup=false;closePanel();
    try{round.setPlayers(players,playTees(course));}catch{ /* a fresh Round is built below anyway */ }
    if(Object.keys(shape).length){rangeGreensPref=saveRangeSetup({...rangeGreensPref,centre:{...rangeGreensPref.centre,...shape}});settings.rangeCentre=rangeGreensPref.centre;}
    enterRange({green}).then(()=>{if(hit!=='mats')setRangeStation({mode:hit});});
   }
  };
 }else if(name==='round'){
  const library=listCourses();
  // A round you could export: one actually being played, not the showcase hole
  // behind the menu and not a practice ground.
  const playingNow=appMode==='play'&&!rangeMode&&!menuBackdrop;
  // The kind of round Play is set up for: a course (saved or the week), an
  // endless run, or a friend's challenge -- each of the last two with a step.
  const lobbyKind=playingNow?'course':lobbyGame;
  content.innerHTML=`<p>Pick a course, invite a few friends, and make a day of it. Courses are shaped in Course studio; a course decides the landscape and its hole count, and everything below is yours to choose.</p>
  <h3>Your course</h3>
  <label class="field">Course<select id="roundCourse">${appMode==='play'?'':`<option value="weekly">${escape(suggestCourseName(weeklySettings()))} · 18 holes · the course of the week</option><option value="endless">Endless · one hole after another</option><option value="friend">A friend’s challenge</option><option value="surprise">Surprise me · a new nine</option>`}${library.map(c=>`<option value="${c.id}">${escape(c.name)} · ${c.settings.holes} holes · ${escape(BIOMES[c.settings.biome]?.name||c.settings.biome)}</option>`).join('')}${library.length||appMode!=='play'?'':'<option value="">No saved courses yet</option>'}</select></label>
  ${library.length?'':'<p class="note">Shape one in Course studio, or let Fairway surprise you below.</p>'}
  <div class="split"><button class="secondary" id="roundStudio"><i data-lucide="mountain"></i> Course studio</button><button class="secondary" id="roundSurprise"><i data-lucide="shuffle"></i> Surprise me &amp; play</button></div>
  ${library.length?'<div class="split"><button class="secondary" id="roundManage"><i data-lucide="library"></i> Manage &amp; share courses</button><button class="secondary danger" id="roundDelete"><i data-lucide="trash-2"></i> Delete this course</button></div>':''}
  <p class="research-label">Surprise me builds a fresh nine-hole course from randomised settings and tees straight off. Save it afterwards from Course studio if you want to keep it.</p>
  ${playingNow?'':'<div class="code-import" id="lobbyImport"><label class="field">Course code<textarea id="lobbyCode" rows="2" placeholder="FW1.…"></textarea></label><button class="secondary" id="lobbyImportGo">Import this code</button></div>'}
  ${lobbyKind==='friend'?friendStepHtml():''}${lobbyKind==='endless'?`<label class="field">Goal<select id="endlessGoal"><option value="" ${endlessGoal?'':'selected'}>None · play as long as you like</option><option value="suddendeath" ${endlessGoal==='suddendeath'?'selected':''}>Sudden death · out at your first bogey</option></select></label>`:''}
  <h3>Format &amp; tees</h3>${formatFields({match:lobbyKind!=='endless'})}${shortTeesField({kind:lobbyKind,playing:playingNow})}${airFields({kind:lobbyKind,playing:playingNow})}<h3>Your group</h3><div class="players-list" id="playerRows"></div><p id="formatNote" class="note"></p><p class="field-error" id="roundError"></p>${(appMode==='play'&&!rangeMode)?'<button class="secondary" id="applyGroup">Apply to this session</button>':''}${playingNow?'':'<button class="primary" data-panel-action id="startRound">Start fresh round <i data-lucide="arrow-right"></i></button>'}
  <h3>Saved rounds</h3>
  ${roundCards()}
  <p class="field-error" id="roundsError"></p>
  <p class="note">A saved round keeps everything: the course, who is playing, where every ball lies and what they have shot. Leaving play offers to save one, and each one above can be exported on its own.</p>
  ${playingNow
   ?'<button class="secondary" id="exportRound"><i data-lucide="download"></i> Export the round you are playing</button>'
   :'<button class="secondary" id="exportRound" disabled title="There is no round in progress — open one from above, or start a round first.">Export the round you are playing</button>'}
  <button class="secondary" id="importRound"><i data-lucide="upload"></i> Import a round from a file</button>
  <input id="importFile" type="file" accept="application/json" hidden>`;
  // WHICH COURSE PLAY OPENS ON: the one chosen last time this session, else
  // the first saved course, else the course of the week (the owner, 21 October
  // 2026: a first launch has the week ready, so Tee off just works).
  // From the menu it is the game type's value, or for a saved course the one
  // chosen last (else the first on the shelf, else none yet).
  {const sel=$('roundCourse'),ok=v=>[...sel.options].some(o=>o.value===v&&v);
   if(playingNow)sel.value=ok(lobbyCourse)?lobbyCourse:ok(library[0]?.id)?library[0].id:sel.options[0]?.value||'';
   else if(lobbyGame==='saved')sel.value=findCourse(lobbyCourse)?lobbyCourse:library[0]?.id||'';
   else sel.value=ok(lobbyGame)?lobbyGame:'weekly';}
  // A COURSE CODE IMPORTED ON PLAY'S COURSE STEP is saved and chosen; a
  // friend's challenge pasted here goes to its own step (rival.js).
  if($('lobbyImportGo'))$('lobbyImportGo').onclick=()=>{const code=$('lobbyCode').value;
   try{$('roundError').textContent='';
    if(isRivalCode(code)){const r=saveRival(code);rivalPick=r.id;lobbyGame=lobbyCourse='friend';lobbyKeep=true;lobbyStep=1;openPanel('round');toast(`That is ${r.name}’s challenge: ${r.course}.`);return;}
    const rec=saveCourse(importCourse(code));lobbyGame='saved';lobbyCourse=rec.id;lobbyKeep=true;lobbyStep=1;openPanel('round');toast(`Imported “${rec.name}”.`);
   }catch(e){$('roundError').textContent=e.message;}};
  const formatNote=wireFormatFields();
  // A primed Apply button goes back to itself the moment the group changes
  // underneath it -- otherwise it still reads "Remove Alex? Press again" after
  // Alex has been added back, and the next press does something else entirely.
  const disarmApply=()=>{const el=$('applyGroup');if(!el||!el.dataset.armed)return;
   delete el.dataset.armed;el.textContent='Apply to this round';};
  const start=lobbyKeep&&groupDraft?.length?draftStart():round.players.slice();lobbyKeep=false;
  // EVERY GUEST LET INTO THE HOST'S ROOM takes a seat (online play), as far
  // as four golfers go; the host may take one out again here.
  if(!playingNow)seatGuests(start);
  groupEditor('playerRows',start,()=>{formatNote?.();disarmApply();});
  if(lobbyKind==='friend')wireFriendStep();
  $('roundStudio').onclick=()=>enterStudio();
  if($('roundManage'))$('roundManage').onclick=()=>openPanel('library');
  // Two taps rather than a browser confirm: deleting a course cannot be undone.
  if($('roundDelete'))$('roundDelete').onclick=b=>{const el=$('roundDelete'),c=findCourse($('roundCourse').value);
   if(!c){$('roundError').textContent='Choose a course to delete.';return;}
   if(el.dataset.armed!==c.id){el.dataset.armed=c.id;el.innerHTML=`Delete “${escape(c.name)}” for good?`;return;}
   deleteCourse(c.id);openPanel('round');toast(`Deleted “${c.name}”.`);};
  if($('roundCourse'))$('roundCourse').onchange=()=>{const el=$('roundDelete');if(el){delete el.dataset.armed;el.innerHTML='<i data-lucide="trash-2"></i> Delete this course';icon();}};
  // NO "START FRESH ROUND" WHILE A ROUND IS BEING PLAYED. This panel is how you
  // change the group and reach your saved rounds mid-round, and the primary
  // button in the tab row offered to throw the round away every time you opened
  // it. Starting a fresh round is a main-menu decision; from here, Apply changes
  // the group you have.
  $('roundSurprise').onclick=async()=>{
   if(flight){toast('Finish the current shot first.');return;}
   try{
    const fresh=surpriseSettings(),name=suggestCourseName(fresh);
    await startRoundOn(fresh,readGroup(),name);
    toast(`“${name}”, built just now.`);
   }catch(e){$('roundError').textContent=e.message;}
  };
  // APPLY TO A ROUND ALREADY IN PROGRESS, without restarting it. Golfers who
  // stay keep their scorecard and their ball; one who joins starts from the tee
  // with their earlier holes blank, because `cards` is indexed by hole and the
  // scorecard guards every cell -- a missing hole reads as not played, which is
  // true. One who leaves takes their card with them, so this asks first.
  if($('applyGroup'))$('applyGroup').onclick=()=>{
   if(flight){toast('Finish the current shot first.');return;}
   if(online?.phase==='playing'){toast('An online group is fixed once the round starts.');return;}
   let players;
   try{players=readDraft();}catch(e){$('roundError').textContent=e.message;toast(e.message);return;}
   // WHO IS ACTUALLY LEAVING: the golfers whose seat is no longer in the draft.
   // This used to be `round.players.slice(players.length)` -- the tail of the
   // list -- which named the wrong golfer whenever the one removed was not the
   // last, and asked you to confirm losing a card that was not the one going.
   const staying=new Set(players.map(p=>p.seat).filter(Number.isInteger));
   const going=round.players.filter(p=>!staying.has(p.id));
   // ASKED BEFORE ANYTHING IS LOST, and by name: removing a golfer takes their
   // scorecard with them and there is no undo.
   //
   // A SECOND PRESS, not `confirm()`. The native dialog is suppressed outright
   // in some embedded browsers, and a suppressed `confirm` returns false -- so
   // Apply did nothing at all, silently, with no way to tell that from a bug.
   // The course list already arms its delete this way.
   const el=$('applyGroup'),armed=going.map(p=>p.id).join(',');
   if(going.length&&el.dataset.armed!==armed){
    el.dataset.armed=armed;
    el.textContent=`Remove ${going.map(p=>p.name).join(' and ')} and their scorecard${going.length>1?'s':''}? Press again`;
    return;
   }
   delete el.dataset.armed;
   try{round.setPlayers(players,playTees(course));}
   catch(e){
    // Loudly. The inline error alone reads as the button doing nothing.
    $('roundError').textContent=e.message;toast(e.message);return;
   }
   // THE GOLFER WHO WAS UP MAY HAVE JUST LEFT. If everyone still in the round
   // has holed out, the hole is over -- finish it rather than waiting for a
   // player who is gone, and let the normal completion flow carry on to the
   // next tee exactly as it would have done.
   const finished=round.done.length&&round.done.every(Boolean)&&!round.holeComplete;
   if(finished)round.completeHole();
   save();closePanel();updateHUD();
   // `showHoleCompletion` is the same routine a holed putt runs: the summary,
   // the scorecard and the countdown to the next tee. Reused rather than
   // reinvented, so a hole that ends this way ends identically to any other.
   if(finished)showHoleCompletion();
   else setUpTurn();
   toast(going.length
    ? `${going.map(p=>p.name).join(' and ')} left. ${round.players.map(p=>p.name).join(', ')} playing on.`
    : `Now playing: ${round.players.map(p=>p.name).join(', ')}.`);
  };
  // The button is not rendered while a round is being played, so this is guarded
  // rather than assumed -- `roundSurprise` and the library's Play both still
  // start a round from here, and they go through `guardRound` to do it.
  if($('startRound'))$('startRound').onclick=async()=>{
   if(flight){toast('Finish the current shot first.');return;}
   const kind=$('roundCourse').value;
   // An online round is played on a course every guest can grow the same:
   // not an endless run (grown hole by hole) or a friend's challenge.
   if(online?.role==='host'&&online.phase==='lobby'&&(kind==='endless'||kind==='friend')){$('roundError').textContent='An online round is played on a course: the course of the week, a saved course, or Surprise me.';return;}
   // What Play again will start next time (last-play.js); a friend's
   // challenge is not kept.
   {const k=['weekly','endless','friend','surprise'].includes(kind)?kind:'saved';rememberPlay(localStorage,{kind:k,courseId:k==='saved'?kind:null,group:readGroup()});}
   if(kind==='surprise'){const s=lobbySurprise||surpriseSettings(),name=suggestCourseName(s);
    try{await startRoundOn(s,readGroup(),name);lobbySurprise=null;toast(`“${name}”, built just now.`);}catch(e){$('roundError').textContent=e.message;}return;}
   if(kind==='weekly'||kind==='endless'||kind==='friend'){try{await (kind==='weekly'?startWeeklyRound:kind==='endless'?startEndlessRun:startRivalRound)(readGroup());}catch(e){$('roundError').textContent=e.message;if(kind==='friend')lobbySheet?.go(1);}return;}
   const chosen=findCourse($('roundCourse').value);
   // Said where it is seen (the foot, beside Tee off), and back to step 1.
   if(!chosen){$('roundError').textContent='Choose a course first, or import a code.';lobbySheet?.go(1);return;}
   try{await startRoundOn(chosen.settings,readGroup(),chosen.name);toast(`“${chosen.name}” is ready.`);}catch(e){$('roundError').textContent=e.message;}
  };
  wireRoundCards(content);
  // EXPORTING "THE ROUND YOU ARE PLAYING" NEEDS ONE. At the menu `round` is the
  // menu backdrop's throwaway, so this wrote a file describing a round nobody
  // had played and called it a save. The rows above export themselves.
  if($('exportRound'))$('exportRound').onclick=()=>{
   if(!playingNow){toast('There is no round in progress to export.');return;}
   download(roundFileName(BIOMES[settings.biome]?.title||'round'),JSON.stringify(saveRecord(),null,2),'application/json');
   toast('Round exported.');
  };
  $('importRound').onclick=()=>$('importFile').click();
  // IMPORTING A ROUND IS ENTERING PLAY, and it is entering play ON TOP of
  // whatever is already there. Every other way in -- the menu, the studio, the
  // range, endless, Resume -- asks to save a round in progress first; this one
  // assigned `round` outright and the round you were playing was simply gone. It
  // also never called `setMode('play')`, so importing from the main menu built
  // the course, said "Saved round restored" and left you looking at the menu.
  //
  // The file is read and validated BEFORE the guard, so a file that turns out to
  // be unreadable does not first make you answer a question about your round.
  $('importFile').onchange=async()=>{
   try{
    if(flight)throw Error('Finish the current shot first.');
    const f=$('importFile').files[0];
    if(!f||f.size>500000)throw Error('Choose a Fairway save smaller than 500 KB.');
    const d=JSON.parse(await f.text());
    const stale=validateSave(d);
    let next=Round.restore(d.round);
    if(next.holes===3)next=new Round({players:next.players,mode:next.mode,holes:9,gimme:next.gimme});
    const apply=()=>{
     challenge=null;round=next;shotLog={uid:next.uid,list:normaliseShots(d.shots)};
     // AN ENDLESS SAVE CARRIES NO COURSE. `saveRecord` writes a placeholder for
     // it, because an endless run is a seed and a hole number rather than a
     // landscape, and the hole is grown back from those two. `resumeRound`
     // already did this; import did not, so an exported endless round came back
     // as a default nine-hole course with the run's hole number pointing into it.
     settings=round.endless?endlessFor(round.seed,round.hole,d.settings):{...DEFAULT_COURSE,...d.settings};
     applyPlaySettings();closePanel();loadCourse();setMode('play');
     if(stale)showVersionNotice();
     else if(round.scrambleSelection){toast('Restored scramble: choose a saved shot in the scorecard panel.');openPanel('score');}
     else toast('Saved round restored.');
    };
    guardRound(apply);
   }catch(e){$('roundError').textContent=e.message;}
   // Without this the same file cannot be chosen twice running: the input still
   // holds it, so picking it again fires no change event and nothing happens.
   finally{$('importFile').value='';}
  };
 }else if(name==='sound'){
  // Kept on this device (audio.js, its own store), like the graphics: not part
  // of a course or a round, so nothing saved changes shape.
  const p=gameAudio?.prefs??{on:true,master:80,effects:100,ambience:70};
  content.innerHTML=`<p>Every sound in Fairway is made as you play, never a recording, so nothing repeats.</p>
  <label class="check"><input id="sndOn" type="checkbox" ${p.on?'checked':''}> Sound on</label>
  ${slider('sndMaster','Volume',p.master,0,100,'%',5)}
  ${slider('sndEffects','Shots, landings and scores',p.effects,0,100,'%',5)}
  ${slider('sndAmbience','The course around you',p.ambience,0,100,'%',5)}
  <p class="note">Wind, birds, insects at night, water when your ball is near it, the odd plane overhead.</p>
  <p class="note">With a launch monitor armed there is no club sound: you hear your own strike. Everything else plays.</p>`;
  $('sndOn').onchange=()=>gameAudio?.setPrefs({on:$('sndOn').checked});
  for(const [id,key] of [['sndMaster','master'],['sndEffects','effects'],['sndAmbience','ambience']])
   $(id).addEventListener('input',()=>gameAudio?.setPrefs({[key]:Number($(id).value)}));
 }else if(name==='graphics'){
  content.innerHTML=`<p>These stay on this device and never travel with a course, so the same course looks the way each machine can afford on every screen it is opened on.</p>
  <label class="field">Quality${QUALITY.map(q=>'').join('')}<select id="gfxQuality">${(phoneDevice?[PHONE,...QUALITY]:QUALITY).map(q=>`<option value="${q}">${QUALITY_LABELS[q]}</option>`).join('')}</select></label>
  <p class="note" id="gfxNote"></p>
  <label class="field">Frame rate cap<select id="gfxFrameCap">${FRAME_CAPS.map(f=>`<option value="${f}">${f?f+' fps':'Follow the display'}</option>`).join('')}</select></label>
  <p class="note">A cap trades refresh rate for headroom. Leave it following the display unless the fans are loud or the picture is uneven.</p>
  <label class="check"><input id="gfxAutoRes" type="checkbox" ${graphics.autoResolution?'checked':''}> Automatic resolution</label>
  <p class="note">When frames run slow, draw fewer pixels — a step at a time, down to half — and take them back once there is room. Aims for 60 frames a second, or your cap if it is lower, and never goes sharper than the quality setting above. Off, the picture stays exactly as sharp as the setting and the frame rate goes where it goes. <span id="gfxAutoResNow"></span></p>
  ${slider('gfxTextSize','Text size',currentTextSize(),TEXT_SIZE.min,TEXT_SIZE.max,'%',TEXT_SIZE.step)}
  <label class="check"><input id="gfxTextAuto" type="checkbox" ${graphics.textSize==='auto'?'checked':''}> Size text automatically</label>
  <p class="note">Everything on screen, larger or smaller: panels, numbers, menus. For a projector or a screen you stand back from. The course itself is drawn the same either way. <span id="gfxTextNote"></span></p>
  <label class="check"><input id="gfxDistantFlags" type="checkbox" ${graphics.distantFlags?'checked':''}> Larger flags far away</label>
  <p class="note">Drawn to size, a flagstick is thinner than a pixel from a long way out and simply disappears. On, the stick and its flag grow with distance so you can always find the hole; from a chip or on the green they are exactly to size. Off, they are to size from everywhere. Only the picture changes: the ball hits the real flagstick either way.</p>
  <h3>Reading the ground</h3>
  <label class="field">How the ground shows its shape<select id="gfxReading">${READINGS.map(r=>`<option value="${r}">${READING_LABELS[r]}</option>`).join('')}</select></label>
  <p class="note"><b>Natural</b>: the slopes show the way the light, the grass and the mowing would show them, kept gentle on greens. <b>Clear</b>: the same, with a green's tilt and its mowing bands drawn plainly enough to read a putt from. <b>Map lines</b>: Clear, with a contour line every metre of height and every 5 cm on the greens -- frankly a map drawn on the grass, and the most legible of the three. None of them changes the ground a ball plays on, or costs a frame.</p>
  <h3>The look of the course</h3>
  <p>Taste, not performance: neither costs a measurable frame, and both apply the moment you move them.</p>
  ${slider('gfxHaze','Distance haze',graphics.haze,0,100,'%',5)}
  <p class="note">Far land fades toward the colour of the sky, a little warmer toward the sun, the way air thickens with distance. Much weaker looking down, so the view from above stays clear. Not weather: it stays on with the weather switched off.</p>
  ${slider('gfxWind','Wind in the trees and grass',graphics.wind,0,100,'%',5)}
  <p class="note">How far trees and grass move in the course's wind. Gusts sweep across as fronts, and each tree bends as a whole, the taller ones swaying slower. It moves the picture only: a trunk bends from the top, never where a ball can reach it, and the ball feels the wind the same whatever this is set to.</p>
  <button class="btn" type="button" id="gfxColourLab">Green colour lab…</button>
  <p class="note">A window over the course for trying another green colour on each landscape, with Copy for Claude to send the picks back to be built in. Your picks show only while it is open.</p>
  <h3>Costs a frame</h3>
  <p>Unlike everything above, these are real work. If the picture is uneven or pauses, start here.</p>
  <label class="check"><input id="gfxTerrainShadows" type="checkbox" ${graphics.terrainShadows?'checked':''}> Terrain casts shadows</label>
  ${phoneDevice?`<label class="check"><input id="gfxGroundBake" type="checkbox" ${graphics.groundBake!==false?'checked':''}> Paint the ground once (Phone setting: faster, a little softer close up)</label>`:''}
  <p class="note">Ridges shade the hollows behind them. Only says anything when the sun is low — at midday a two metre roll casts almost nothing. One draw call per shadow cascade, over ground that is already built.</p>
  <label class="check"><input id="gfxReflections" type="checkbox" ${graphics.reflections?'checked':''}> Water reflections</label>
  <p class="note">Ponds, lakes and creeks reflect the course around them rather than only the sky. Nothing extra per frame: each body's reflection is photographed when the course is built and again whenever the sun moves about six degrees, a pause of around 40–65 ms each time. Switched off, none of that happens, and water still moves and still reflects the sky.</p>
  <label class="check"><input id="gfxFloodShadows" type="checkbox" ${graphics.floodlightShadows?'checked':''}> Floodlight shadows</label>
  <p class="note">With the course floodlit, the lamps nearest your shot throw shadows — five of them, or three on High and Ultra, whose own sun shadows take the room. Redrawn only when the lamps or the view move, so they cost nothing frame to frame. The first switch on a course takes a few seconds to prepare, longer on Ultra, while you play on; after that it is instant.</p>
`;
  const note=()=>$('gfxNote').textContent={
   phone:'Made for a phone: the hole you are playing is drawn in full and the rest of the course more lightly, shadows are redrawn less often, and the ground away from you is coarser. Picked every time the game opens on a phone.',
   low:'Trims shadows, draw distance and planting so older laptops and integrated graphics keep up.',
   medium:'Renders exactly as Fairway always has.',
   high:'Soft shadows everywhere, drifting cloud shade, light shafts, a far horizon and thicker planting. Wants a discrete GPU.',
   ultra:'Everything high does, with sharper shadows reaching further, bloom, and a forest floor of ferns and fallen sticks round you under the trees. Measured at the full frame budget of a 120 Hz display on an RTX 4090 — cap the frame rate if it struggles.',
  }[graphics.quality];
  $('gfxQuality').value=graphics.quality;$('gfxFrameCap').value=String(graphics.frameCap);note();
  $('gfxQuality').onchange=()=>{
   const next=$('gfxQuality').value,rebuild=needsRebuild(graphics.quality,next);
   graphics=saveGraphics({...graphics,quality:next});
   view.applyQuality(graphics.quality);note();
   // Grass and canopy density are baked into the scene graph, so those tiers
   // need the course redrawn. The world itself is untouched either way.
   if(rebuild&&world){view.build(world,'cartoon',round.hole);drawMarks();}
   toast(`Graphics set to ${next}.`);
  };
  // A float write into uniforms the ground material already holds: no rebuild,
  // no recompile, so these take effect on the frame after the click.
  // One choice writes every ground cue (graphics.js READINGS): uniforms the
  // ground material already holds, so it shows on the next frame.
  $('gfxReading').value=graphics.groundReading;
  $('gfxColourLab').onclick=()=>{popups?.close('settings');closePanel();colourLab().show();};
  $('gfxReading').onchange=()=>{const r=$('gfxReading').value;graphics=saveGraphics({...graphics,groundReading:r,...readingCues(r)});view.setGroundCues(graphics);};
  // Live uniform writes, same as the toggles above: no rebuild, no recompile.
  // THE READOUT IS NOT THIS FUNCTION'S JOB. `wireSliders` already updates an
  // output named <id>Value from the input's own data-unit, for every range in
  // the panel. Hand-rolling the markup and the readout instead of using the
  // `slider` helper left wireSliders looking up an element that did not exist,
  // and it threw on EVERY input event while this handler quietly worked -- so
  // the slider moved, the number updated, and the console filled up.
  for(const [id,key] of [['gfxHaze','haze'],['gfxWind','wind']])
   $(id).oninput=e=>{
    graphics=saveGraphics({...graphics,[key]:Number(e.target.value)});
    view.setGroundCues(graphics);
   };
  $('gfxDistantFlags').onchange=()=>{graphics=saveGraphics({...graphics,distantFlags:$('gfxDistantFlags').checked});view.setDistantFlags(graphics.distantFlags);};
  if($('gfxGroundBake'))$('gfxGroundBake').onchange=()=>{graphics=saveGraphics({...graphics,groundBake:$('gfxGroundBake').checked});view.setGroundBake(graphics.groundBake);};
  $('gfxTerrainShadows').onchange=()=>{graphics=saveGraphics({...graphics,terrainShadows:$('gfxTerrainShadows').checked});view.setTerrainShadows(graphics.terrainShadows);};
  $('gfxReflections').onchange=()=>{graphics=saveGraphics({...graphics,reflections:$('gfxReflections').checked});view.setReflections(graphics.reflections);};
  // The first switch on a course builds every floodlit shader again with the new
  // number of shadows -- measured at 4.4 s on an Ultra nine with 57 lamps,
  // the game running smoothly throughout -- so it says so, and says when it lands.
  // Every switch after that on the same course is instant.
  $('gfxFloodShadows').onchange=()=>{
   graphics=saveGraphics({...graphics,floodlightShadows:$('gfxFloodShadows').checked});
   const on=graphics.floodlightShadows,said=on?'Floodlight shadows on.':'Floodlight shadows off.';
   let landed=false;
   const slow=setTimeout(()=>{if(!landed)toast('Preparing floodlight shadows. Play on; they change when ready.');},400);
   view.setFloodShadows(on).then(()=>{landed=true;clearTimeout(slow);if(graphics.floodlightShadows===on)toast(said);});
  };
  $('gfxFrameCap').onchange=()=>{graphics=saveGraphics({...graphics,frameCap:Number($('gfxFrameCap').value)});toast(graphics.frameCap?`Capped at ${graphics.frameCap} fps.`:'Following the display refresh rate.');};
  // Applied when the slider is LET GO, not while it moves: a new text size lays
  // this panel out again, and doing that under a dragging cursor moved the slider
  // out from under it (the same lesson as the green slope warning).
  $('gfxTextSize').onchange=()=>{graphics=saveGraphics({...graphics,textSize:Number($('gfxTextSize').value)});$('gfxTextAuto').checked=false;applyUiScale();};
  $('gfxTextAuto').onchange=()=>{graphics=saveGraphics({...graphics,textSize:$('gfxTextAuto').checked?'auto':Number($('gfxTextSize').value)});applyUiScale();const v=currentTextSize();$('gfxTextSize').value=v;$('gfxTextSizeValue').textContent=v+'%';};
  textSizeNote();
  $('gfxAutoRes').onchange=()=>{graphics=saveGraphics({...graphics,autoResolution:$('gfxAutoRes').checked});autoResolutionNote();toast(graphics.autoResolution?'Resolution now drops a step when frames run slow.':'Resolution stays where this setting puts it.');};
  autoResolutionNote();
 }else if(name==='camera'){
  const c=view.config;
  // ONE SECTION, and which controls are in it depends on the answer to one
  // question: is this a simulator bay or a screen on a desk?
  //
  // In a bay none of it is taste -- the screen is a window, you stand a measured
  // distance from it, and there is exactly one vertical angle that makes the
  // course line up with the room. On a desk it is entirely taste. Showing both
  // sets at once meant two groups of controls that contradict each other, one of
  // which was doing nothing, so only the live set is rendered.
  //
  // There is no "camera view" picker here. Player, overview, the green and free
  // flight are all one click away on the tools tray, which is on screen the
  // whole time; a second copy in a settings panel made the view you happen to be
  // looking through into a saved preference, which is how opening this from the
  // main menu once saved "free flight" and greeted the next launch with it.
  content.innerHTML=`<p>Set the view up for your screen or your simulator bay. These stay on this device, survive a reload, and follow you between play, the range and the studio — they never travel inside a course or a round you share.</p>
  <label class="check"><input id="cameraSim" type="checkbox" ${c.sim?'checked':''}> Simulator bay · measure the view instead of choosing it</label>
  <p class="note">${c.sim
   ?'The camera stands where you stand: directly behind the ball, at your eye height, with the field of view your screen and your distance from it actually subtend. Off the green the ball sits below the bottom of the frame, which is where it is in the room; on the green the camera backs off far enough to show it, because you aim a putt from the ball.'
   :'Off. The camera is placed by the numbers below instead. Switch this on if you play into a projector or a screen you stand in front of.'}</p>
  ${c.sim?`
  ${slider('eyeHeight','Your eye height',c.eyeHeight,1,2.4,' m',.01)}
  ${slider('ballAhead','Ball in front of you',c.ballAhead,.2,3,' m',.05)}
  <div class="bay-sides"><label class="field">Screen width (in)<input type="number" id="screenWidth" min="12" max="480" step="0.5" value="${c.screenWidth}"></label>
  <label class="field">Screen height (in)<input type="number" id="screenHeight" min="8" max="300" step="0.5" value="${c.screenHeight}"></label></div>
  <p class="note" id="bayShape"></p>
  ${slider('standFeet','You stand from the screen',c.standFeet,2,30,' ft',.5)}
  ${slider('standSide','Your mat, left or right of the screen centre',c.standSide??0,-10,10,' ft',.1)}
  <p class="note">Negative is left, as you face the screen. The camera still looks straight down your target line; the picture slides sideways, the way a projector's lens shift does, so the line lands where it really is in the room.</p>`
  :`
  ${slider('cameraHeight','Height above the ball',c.height,1,40,' m',.5)}
  ${slider('cameraDistance','Distance behind the ball',c.distance,5,70,' m')}
  ${slider('cameraOffset','Horizontal offset',c.offset,-20,20,' m',.5)}
  ${slider('cameraFov','Field of view',c.fov,30,90,'°')}`}
  <p class="note" id="bayNote"></p>
  <label class="check"><input id="cameraFollow" type="checkbox" ${c.follow?'checked':''}> Follow the ball in flight</label>
  <label class="field">Shot camera<select id="cameraShot"><option value="follow" ${c.shotCamera!=='tv'?'selected':''}>Follow the flight · the camera trails the ball</option><option value="tv" ${c.shotCamera==='tv'?'selected':''}>Television · a still camera, then one where it lands</option></select></label>
  <label class="check"><input id="cameraReview" type="checkbox" ${c.review!==false?'checked':''}> Show the whole shot when the ball stops</label>
  <label class="check"><input id="cameraHoleIntro" type="checkbox" ${c.holeIntro!==false?'checked':''}> Hole introductions</label>
  <p class="note">Each new hole opens with its card and a sweep from the tee to the green; any key, click or tap skips it, and a shot is never held up by it.</p>
  <p class="note">The camera follows each shot along the line it was struck on and never circles the ball. A putt is followed from behind and the camera stops two metres short of the cup, then only turns to watch the ball in.</p>
  ${slider('freeSpeed','Free-flight speed',c.freeSpeed||45,5,180,' m/s')}
  <p class="note">Free flight: drag to look; W/A/S/D to move; R/F to rise or descend; Shift to move faster. Arrow keys look around. The on-screen controls work with touch.</p>
  <button class="secondary" id="resetCamera">Reset camera</button>`;
  // What the bay works out, or -- with the sliders in charge -- where you would
  // have to stand for the angle you picked. Either way it is the same arithmetic
  // read in the two directions, so the note can never contradict the control.
  const bayNote=()=>{
   const el=$('bayNote');if(!el)return;
   if(c.sim){
    const w=Number($('screenWidth').value),h=Number($('screenHeight').value);
    const angle=projectorFov({screenHeight:h,standFeet:Number($('standFeet').value)});
    el.textContent=angle?`That bay gives a ${angle}° field of view.`:'Enter the screen width and height and a distance to work out the field of view.';
    // The shape, from the sides; and a warning when the game's window is a
    // different shape from the screen, because the projector will stretch it.
    const shape=$('bayShape');
    if(shape){const name=aspectName(w,h),host=$('world'),win=host?host.clientWidth/Math.max(1,host.clientHeight):0,r=w>0&&h>0?w/h:0;
     shape.textContent=name?`Screen shape ${name}. The view is drawn in that shape whatever size the game's window is, because the projector stretches the window onto the screen.`
      +(r&&win&&Math.abs(win/r-1)>.03?` Right now the window is ${aspectName(win,1)}, so on this display the picture looks stretched; full screen on the projector, it lines up.`:''):'';}
   }else{
    const stand=standForFov({screenHeight:c.screenHeight,fov:Number($('cameraFov').value)});
    el.textContent=stand?`For reference: on a ${c.screenWidth}" by ${c.screenHeight}" screen, ${Number($('cameraFov').value)}° is what you would see standing about ${stand} ft back.`:'';
   }
  };
  const apply=()=>{
   Object.assign(c,{freeSpeed:Number($('freeSpeed').value),follow:$('cameraFollow').checked,review:$('cameraReview').checked,holeIntro:$('cameraHoleIntro')?.checked!==false,shotCamera:$('cameraShot')?.value==='tv'?'tv':'follow'});
   if(c.sim)Object.assign(c,{eyeHeight:Number($('eyeHeight').value),ballAhead:Number($('ballAhead').value),
    screenWidth:Number($('screenWidth').value)||c.screenWidth,screenHeight:Number($('screenHeight').value)||c.screenHeight,standFeet:Number($('standFeet').value),standSide:Number($('standSide').value)});
   else Object.assign(c,{height:Number($('cameraHeight').value),offset:Number($('cameraOffset').value),
    distance:Number($('cameraDistance').value),fov:Number($('cameraFov').value)});
   // Saved to the CAMERA's own key, never to the round. A bay describes the room
   // you are standing in: it has to survive discarding a round, has to be the
   // same in the range and the studio, and must not travel inside one you share.
   //
   // `mode` is deliberately NOT written from here. It is where you are looking,
   // not how you look, and the menu backdrop owns it while the menu is up.
   saveCamera({...c,mode:loadCamera().mode});
   view.setCamera(round.position,aim,true);updateExplorer();bayNote();save();
  };
  bayNote();
  // Switching the bay changes which controls exist, so it redraws rather than
  // leaving a set of dead sliders on screen.
  $('cameraSim').onchange=()=>{c.sim=$('cameraSim').checked;saveCamera({...c,mode:loadCamera().mode});view.setCamera(round.position,aim,true);applyUiScale();openPanel('camera');};
  content.querySelectorAll('input,select').forEach(e=>{if(e.id!=='cameraSim')e.addEventListener('input',apply);});
  // Automatic text size follows the bay -- once a slider is let go, not while it
  // is dragged (it lays the panel out again).
  content.querySelectorAll('input,select').forEach(e=>{if(e.id!=='cameraSim')e.addEventListener('change',applyUiScale);});
  $('resetCamera').onclick=()=>{Object.assign(c,DEFAULT_CAMERA,{mode:c.mode});setTimeout(applyUiScale);saveCamera({...DEFAULT_CAMERA,mode:loadCamera().mode});view.setCamera(round.position,aim,true);updateExplorer();save();openPanel('camera');};
 }else if(name==='views'){
  // A TOOL, not a takeover. Side-on and top-down are the two shapes the 3D view
  // cannot make -- it looks down the one axis each of them measures -- but they
  // are also not what you want on screen while you are hitting, so this is a
  // popup you open rather than a panel that appears.
  content.innerHTML=`<p>The shot flat: height down the line, and the ground track across it.</p>`
   +`<p class="note" id="viewsCaption"></p>`
   +`<canvas id="shotSide" class="shot-view" width="360" height="132"></canvas>`
   +`<canvas id="shotPlan" class="shot-view" width="360" height="132"></canvas>`
   +`<p class="note">Distances along the bottom are yards from where the ball was struck. The dashed centre line on the lower plot is the line you aimed down, not the line to the green — so a shot aimed at a target and hit straight reads straight.</p>`;
  drawShotViews();
 }else if(name==='lab'){
  // WHAT THE BENCH NEEDS AND NOTHING ELSE. The lab used to be a mode with its own
  // flat green, a floating bar, twelve putt presets and four approach presets.
  // The range is already a flat bench with a green you can put on any number, so
  // the mode is gone and this is what was actually being reached for: the two
  // turf numbers that decide what a ball does when it lands and once it rolls,
  // and a way to fire an exact shot instead of swinging one.
  const firm=firmnessValue(settings.turf?.greenFirmness),stimp=settings.turf?.stimp??10;
  content.innerHTML=`<p>Bench conditions for the range. Both apply straight away, to this shot and every one after it.</p>`
   +`<label class="field">Green firmness <output id="labFirmnessRead">${firmnessRead(firm)}</output>`
   +`<input type="range" id="labFirmness" min="-1" max="1" step="0.05" value="${firm}" aria-label="Green firmness, soft to firm"></label>`
   +`<div class="lab-chips">${FIRMNESS_NAMES.map(n=>`<button data-firm="${n}"${Math.abs(FIRMNESS[n]-firm)<1e-9?' class="on"':''}>${FIRMNESS_LABELS[n]}</button>`).join('')}</div>`
   +`<p class="note">Firmness is the landing. It decides how high a ball bounces and whether it holds, and it acts on greens and their fringes only.</p>`
   +`<label class="field">Green speed <output id="labStimpRead">Stimp ${stimp.toFixed(1)}</output>`
   +`<input type="range" id="labStimp" min="6" max="15" step="0.5" value="${stimp}" aria-label="Green speed in Stimp feet"></label>`
   +`<div class="lab-chips">${STIMP_PRESETS.map(([label,ft])=>`<button data-stimp="${ft}"${Math.abs(ft-stimp)<1e-9?' class="on"':''}>${label}</button>`).join('')}</div>`
   +`<h3>Fire a shot</h3>`
   +`<label class="field" for="labShotText">Ball speed, launch, direction, spin, axis &mdash; or paste Open Connect JSON</label>`
   +`<textarea id="labShotText" rows="2" spellcheck="false" placeholder="111, 20, 0, 6500, 0">${escape(labShotText)}</textarea>`
   +`<button class="primary" id="labFire">Take shot</button>`
   +`<p class="note">Fired from the mat, through the same simulator a swing goes through. Nothing is invented: the five numbers you give are the five numbers the ball leaves with, and the shot is recorded as Launch monitor in your shot data.</p>`;
  for(const b of content.querySelectorAll('[data-firm]'))b.onclick=()=>labFirmness(b.dataset.firm);
  for(const b of content.querySelectorAll('[data-stimp]'))b.onclick=()=>labStimp(Number(b.dataset.stimp));
  $('labFirmness').oninput=e=>labFirmness(Number(e.target.value));
  $('labStimp').oninput=e=>labStimp(Number(e.target.value));
  // Typing must NOT redraw the panel. The text is mirrored into module state and
  // rendered from there, so a firmness change cannot eat a half-typed line.
  $('labShotText').oninput=e=>{labShotText=e.target.value;};
  const fire=()=>{try{labStrike();}catch(e){toast(e.message);}};
  $('labFire').onclick=fire;
  $('labShotText').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();fire();}};
 }else if(name==='range'){
  // Opened by itself when the range is, and from the view bar's own button
  // (rangeControls) once closed -- the range's controls should never be lost.
  renderRangePanel(content);
 }else if(name==='shot'){
  // THE SWING METER'S WINDOW, in place of Shot shape (14 October 2026). The
  // difficulty belongs to the golfer who is up -- it is kept in their profile, so
  // a group can play on different settings -- and the rest says what the
  // shot's shape, spin and lie do, because none of it is a slider any more.
  const prof=profileOf(round.player),cur=meterDifficulty(prof);
  const notes={
   easy:'Only the line is judged, with a wide allowance; the blue stop and the yards show as you pull, and the blue stop allows for the wind.',
   normal:'The line and your tempo, with a medium allowance. You judge the wind.',
   hard:'The line from the start of the push, the curve at its finish, and your tempo, with a narrow allowance; no blue stop, and yards only when your thumb is still. You judge the wind.',
  };
  const rows=Object.entries(DIFFICULTIES).map(([k,d])=>`<label class="meter-choice${k===cur?' on':''}"><input type="radio" name="meterDifficulty" value="${k}" ${k===cur?'checked':''} ${prof?'':'disabled'}><strong>${d.label}</strong><small>${notes[k]}</small></label>`).join('');
  // PULL AND PUSH is how a finger or mouse swings (pull-push-swing; the owner,
  // 16 November 2026, the three taps gone for them). Space and a controller
  // keep the three taps until their replacement is decided.
  content.innerHTML=`<h3>Pull and push</h3><p>Press <strong>Swing</strong> in the swing box to open the swing pad, and drag it by its top bar to wherever suits your hand -- it stays there. Put your thumb (or the mouse) down in the pad, pull back below the gold strike line for the distance (the ruler on the left, with the blue stop), and push up through the line to strike. On a controller, the right stick does the same, and opens the pad if it is closed. Nothing moves unless you move it. The dashed line is your aim: push along it, and on a side slope it leans uphill. Lift before the push, or let the stick go, and nothing is struck; Escape cancels. A tap on the course still aims.</p><h3>Difficulty${prof?` for ${escape(prof.name)}`:''}</h3><div class="meter-choices">${rows}</div>${prof?'':'<p class="note">This golfer has no profile, so the meter plays on Normal.</p>'}<h3>Start, height and spin</h3><p class="note">Where the ball starts and how high it goes come from the swing: where your thumb finishes picks the shot from the cells above the strike line. <strong>Start:</strong> the way the thumb goes from just below the line to where it stops -- straight on for a straight shot, out to the right for a push (the ball starts right of the aim), out to the left for a pull. <strong>Height:</strong> how far past the line it carries -- stop just past it for low, on into the middle row for normal, up into the top row for high. Near the green with a wedge, Low becomes Bump &amp; run and High becomes Flop. The pad shuts a second after the shot; open it again before your next stroke to see that stroke's path. <strong>Spin, and the draw and fade:</strong> a ball curves because of its spin, so the curve is on the spin ball. Drag its dot -- low on the ball for more backspin, high for less, left for a draw and right for a fade (as a right-hander's); while you drag, the backspin and spin axis the ball will leave with are shown. A push with a full draw comes back to the aim; so does a pull with a full fade. Tap the ball to centre it (on a controller, the d-pad moves it and X centres it). Spin away from the middle narrows your allowance. After each stroke the swing box shows what you hit, with your tempo against the ideal; on Hard your backswing should take about three times as long as your push, or the ball loses a little speed.</p><h3>The lie</h3><p class="note">Semi-rough costs 4% of ball speed, rough 10% and sand 20%. The pull's allowance narrows in rough and sand. Launch-monitor shots lose the same ball speed, unless the round's <em>Format &amp; tees</em> switches that off.</p><button class="secondary" id="applyShot">Back to the fairway</button>`;
  content.querySelectorAll('input[name=meterDifficulty]').forEach(r=>r.onchange=()=>{try{setProfileMeter(profiles,prof.id,r.value);}catch(e){toast(e.message);return;}meterScaleKey='';updateAim();updateHUD();openPanel('shot');});
  $('applyShot').onclick=()=>closePanel();
 }else if(name==='score'){
  let status='';if(round.mode==='match'){const diff=round.match.A-round.match.B;status=diff===0?'All square':`Team ${diff>0?'A':'B'} · ${Math.abs(diff)} up`;if(round.finished&&diff)status=`Team ${diff>0?'A':'B'} wins${round.holes-round.hole-1?' '+Math.abs(diff)+' & '+(round.holes-round.hole-1):''}`;}
  if(round.finished&&round.mode!=='match'){const entries=round.mode==='scramble'?[...new Set(round.players.map(p=>p.team))].map(t=>({name:'Team '+t,total:sumScores(round.teamCards[t])})):round.players.map((p,i)=>({name:p.name,total:sumScores(round.cards[i])}));const min=Math.min(...entries.map(e=>e.total));const winners=entries.filter(e=>e.total===min);status=winners.map(e=>e.name).join(' & ')+(winners.length>1?' tie':' wins')+' · '+scoreText(min);}
  const ENDLESS_WINDOW=18;
  const allPars=roundPars();
  const from=round.endless?Math.max(0,round.pars.length-ENDLESS_WINDOW):0;
  const pars=allPars.slice(from);
  // Yardages come off the built course, which an endless run no longer has for
  // any hole but the one under the player's feet.
  // With the par 3 tees on (short-tees.js), the one row of yards is theirs.
  const teeRows=round.endless?[]:world.holes.every(h=>shortOn(h,round))?[{name:'par3',label:'Par 3',yards:world.holes.map(h=>Math.round(h.shortTee.yards))}]
   :TEE_ORDER.filter(t=>world.holes.every(h=>h.tees[t])).map(t=>({name:t,yards:world.holes.map(h=>Math.round(h.tees[t].yards))}));
  const hcol=h=>from+h+1;
  // SKINS (skins.js): the count on the top line, the result once the round is
  // over, and a Skins row under the golfers -- each decided hole's winner as
  // their colour and the skins it paid, or an arrow where a tie carried them.
  const sk=round.mode==='skins'?skins(round.cards,decidedHoles(round)):null;
  if(sk)status=skinsStatus(round.players.map(p=>p.name),sk,{finished:round.finished,holes:round.holes});
  const skinCell=g=>{const e=sk.perHole[g];return !e?'<td>—</td>':e.winner===null?'<td class="skin-carry" title="Tied: carried to the next hole">→</td>':`<td title="${escape(round.players[e.winner].name)}"><span class="player-dot" style="background:${playerColour(e.winner)}"></span>${e.value}</td>`;};
  // A FRIEND'S CARD (rival.js): their row under the golfers, in the white of
  // their shot lines, and where each golfer stands against it.
  const rv=round.endless?null:activeRival();
  const rivalRow=rv?`<tr class="rival-row"><td><span class="player-dot" style="background:#ffffff"></span>${escape(rv.name)}’s card</td>${pars.map((_,h)=>{const v=rv.card[from+h],mk=paperMark(v,pars[h]);return `<td${mk?` class="mk-${mk}"`:''}>${Number.isFinite(v)?scoreText(v):'—'}</td>`;}).join('')}<td>${scoreText(sumScores(rv.card))}</td>${(rel=>`<td class="to-par" data-side="${parSide(rel,true)}">${parText(rel)}</td>`)(sumScores(rv.card)-allPars.reduce((a,b)=>a+b,0))}</tr>`:'';
  const skinsRow=sk?`<tr class="skins-row"><td>Skins</td>${pars.map((_,h)=>skinCell(from+h)).join('')}<td>${sk.won.reduce((a,b)=>a+b,0)}</td><td>${sk.carry?`${sk.carry} carried`:''}</td></tr>`:'';
  content.innerHTML=`${status?`<div class="match-status">${escape(status)}</div>`:''}${rv?`<p class="rival-status">${rivalLines().map(escape).join(' · ')}</p>`:''}<p class="score-where">${round.endless?`Endless · seed ${escape(round.seed)}`:escape(playingCourseName())} · ${{scramble:'Team scramble',match:'Best-ball match',skins:'Skins'}[round.mode]||'Stroke play'} · ${round.finished?'Final scores':'Hole '+(round.hole+1)}</p>${round.endless&&from>0?`<p class="research-label">Showing the last ${ENDLESS_WINDOW} holes. Total and +/- cover all ${round.pars.length}.</p>`:''}<div class="score-table-wrap"><table class="score-table"><thead><tr><th>Hole</th>${pars.map((_,h)=>`<th${round.holeComplete&&from+h===round.hole?' class="rh-done"':''}>${hcol(h)}</th>`).join('')}<th>Total</th><th>+/-</th></tr><tr><th>Par</th>${pars.map(p=>`<td>${p||'—'}</td>`).join('')}<td>${allPars.reduce((a,b)=>a+b,0)}</td><td>E</td></tr>${teeRows.map(t=>`<tr class="yardage-row"><th><span class="tee-dot ${t.name}"></span>${t.label??t.name} yd</th>${t.yards.map(y=>`<td>${y}</td>`).join('')}<td>${t.yards.reduce((a,b)=>a+b,0)}</td><td></td></tr>`).join('')}</thead><tbody>${round.players.map((p,i)=>`<tr class="${round.active===i?'current':''}"><td><span class="player-dot" style="background:${playerColour(i)}"></span>${escape(p.name)}${['match','scramble'].includes(round.mode)?' · '+p.team:''}${(t=>t?`<small class="golfer-title">${escape(t)}</small>`:'')(titleName(seatLooks(i).title))}</td>${pars.map((_,h)=>{const g=from+h,mk=paperMark(round.cards[i][g],pars[h]);return `<td${mk?` class="mk-${mk}"`:''}>${round.cards[i][g]!==undefined?scoreText(round.cards[i][g]):(g===round.hole&&round.strokes[i]>0?scoreText(round.strokes[i])+'*':'—')}</td>`;}).join('')}<td>${scoreText(sumScores(round.cards[i]))}</td>${(({rel,played})=>`<td class="to-par" data-side="${parSide(rel,played)}"${parTint(rel,played)?` style="background:${parTint(rel,played)}"`:''}>${played?parText(rel):'—'}</td>`)(toPar(i))}</tr><tr class="putts-row"><td>Putts</td>${pars.map((_,h)=>`<td>${round.puttCards[i][from+h]!==undefined?scoreText(round.puttCards[i][from+h]):'—'}</td>`).join('')}<td>${scoreText(sumScores(round.puttCards[i]))}</td><td></td></tr>`).join('')}${skinsRow}${rivalRow}</tbody></table></div>${!round.holeComplete&&!round.finished&&round.strokes.some(n=>n>0)?`<p class="research-label">* Hole in progress. Totals include completed holes. ${round.mode==='scramble'?'Teammates share one score.':''}</p>`:round.mode==='scramble'?'<p class="research-label">Teammates share one score.</p>':''}${round.scrambleSelection?'<h3>Choose your team’s lie</h3><p>Close this card: every ball the team hit is on the course, and the bar at the foot of the screen steps between them.</p>':''}${round.holeComplete&&!round.finished?'<div class="hole-advance"><p id="autoAdvanceLabel">Hole complete</p><button class="secondary" id="pauseAdvance">Stay on scorecard</button><button class="primary" id="nextHoleScore">Next hole now →</button></div>':''}<button class="secondary" id="downloadScore">Download scorecard</button>`;
  // Between holes Download goes in the countdown's row, not alone under it (UI/UX pass V2).
  {const adv=content.querySelector('.hole-advance'),dl=$('downloadScore');if(adv&&dl)adv.querySelector('#pauseAdvance')?.before(dl);}

  if(round.finished&&hud1){content.insertAdjacentHTML('afterbegin',roundCompleteHtml());$('drawerTitle').textContent='Round complete';if(roundSoundFor!==round.uid){roundSoundFor=round.uid;gameAudio?.moment?.('round');}$('resNew').onclick=()=>openPanel('round');$('resMenu').onclick=()=>returnToMenu();if($('resTour'))$('resTour').onclick=()=>{tourView='hub';openPanel('tour');};$('resSave').onclick=()=>$('downloadScore')?.click();
   // THE CARD FIRST: the table goes under the title, and what the results
   // already say -- the course line, the in-progress note, the friend's running
   // line, a second download button -- leaves (owner, 20 October 2026). The
   // download button stays in the page, hidden, because Save card presses it.
   const res=content.querySelector('.rh-results'),wrap=content.querySelector('.score-table-wrap');
   if(res&&wrap)res.querySelector('.rh-res-head').after(wrap);
   content.querySelectorAll(':scope>:is(.score-where,.research-label,.rival-status,.match-status)').forEach(n=>n.remove());
   $('downloadScore').hidden=true;
   // Challenge a friend: the code is copied and shown, and can be saved as a
   // file for an app that will not take a message that long. One golfer's
   // card goes at once; with several, the box asks whose.
   const sendCard=async seat=>{
    try{const who=round.players[seat].name,code=rivalCodeFor(seat),out=$('rivalCodeOut');
     out.hidden=false;out.value=code;$('rivalSaveFile').hidden=false;
     $('rivalSaveFile').onclick=()=>download(`Fairway challenge - ${who.replace(/[^A-Za-z0-9 _-]/g,'')||'golfer'}.txt`,code,'text/plain');
     out.focus();out.select();
     toast(await copyText(code)?`${who}’s challenge copied: ${code.length.toLocaleString()} characters to send.`:'Challenge code ready: copy it from the box.');
    }catch(e){toast(e.message);}};
   if($('resShare'))$('resShare').onclick=()=>{$('resShareBox').hidden=false;if(round.players.length===1)sendCard(0);else content.querySelector('[data-rival-seat]')?.focus();};
   content.querySelectorAll('[data-rival-seat]').forEach(b=>b.onclick=()=>sendCard(Number(b.dataset.rivalSeat)));}
  if($('pauseAdvance'))$('pauseAdvance').onclick=()=>{cancelAdvance();$('autoAdvanceLabel').textContent='Automatic advance paused';$('pauseAdvance').disabled=true;};if($('nextHoleScore'))$('nextHoleScore').onclick=()=>{advanceHole();};$('downloadScore').onclick=()=>{const rows=[['Player','Team',...allPars.map((_,h)=>'Hole '+(h+1)),'Total','+/-'],['Par','',...allPars,allPars.reduce((a,b)=>a+b,0),'E'],...teeRows.map(t=>[t.name+' yards','',...t.yards,t.yards.reduce((a,b)=>a+b,0),'']),...round.players.flatMap((p,i)=>[[p.name,p.team,...allPars.map((_,h)=>round.cards[i][h]??''),sumScores(round.cards[i]),(({rel,played})=>played?parText(rel):'')(toPar(i))],[p.name+' putts',p.team,...allPars.map((_,h)=>round.puttCards[i][h]??''),sumScores(round.puttCards[i]),'']]),...(sk?[['Skins','',...allPars.map((_,h)=>{const e=sk.perHole[h];return !e?'':e.winner===null?'carried':`${round.players[e.winner].name} ${e.value}`;}),sk.won.reduce((a,b)=>a+b,0),sk.carry?`${sk.carry} carried`:'']]:[])];download('fairway-scorecard.csv',rows.map(r=>r.map(v=>'"'+String(v).replace(/^[=+@-]/,"'"+'$&').replaceAll('"','""')+'"').join(',')).join('\n'),'text/csv');};
 }else if(name==='monitor'){
  content.innerHTML=`<p>Play with a launch monitor, through any Open Connect v1 connector.</p><p class="note">Run <b>run_fairway_server</b> from the download and keep its window open: your connector sends shots to it on port 1921, and it passes them to this page (the address below, port 1922).</p>${location.protocol==='https:'?`<p class="note">This copy is loaded securely from the web, and a browser will not let a secure page reach the bridge on your network. To play with a monitor, open the game from the bridge itself: start it with <code>FAIRWAY_HTTP_HOST</code> set to the computer's network address, then open <code>http://&lt;that address&gt;:1922</code> on this device. INSTALLATION.md has the steps.</p>`:''}<label class="field">Bridge address<input id="bridgeUrl" value="${escape(lastBridgeUrl)}" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="url"></label><button class="primary" id="connectBridge">${ws?'Disconnect bridge':'Connect bridge'}</button><label class="check"><input id="armMonitor" type="checkbox" ${armSwitch?'checked':''} ${!monitorConnected?'disabled':''}> Arm monitor for live shots</label><p class="research-label" id="monitorStatus">${monitorConnected?'Bridge connected. Device readiness is reported separately.':'Disconnected. Manual controls are available.'}</p><p class="note lm-docs">Which launch monitors work, and how to set up rēlā: README.md in the download.</p><h3>Try a sample shot</h3><label class="field">Open Connect JSON<textarea id="shotJson">${escape(JSON.stringify({DeviceID:'Fairway test',Units:'Yards',ShotNumber:1,APIversion:'1',BallData:{Speed:147.5,VLA:14.3,HLA:2.3,TotalSpin:3250,SpinAxis:-13.2},ShotDataOptions:{ContainsBallData:true,ContainsClubData:false}},null,2))}</textarea></label><p class="field-error" id="jsonError"></p><button class="secondary" id="testJson">Try a sample shot</button>`;
  $('connectBridge').onclick=()=>{if(ws){ws.close();ws=null;armSwitch=false;setConnection(false);openPanel('monitor');}else connectBridge($('bridgeUrl').value.trim());};$('armMonitor').onchange=()=>{armSwitch=$('armMonitor').checked;updateHUD();sendPlayer();monitorSetup?.paint();};$('testJson').onclick=()=>{try{const d=parseLaunchMessage($('shotJson').value);if(!d)throw Error('This message contains no shot data.');if(!takeShot(d))throw Error('Complete the current shot or hole first.');}catch(e){$('jsonError').textContent=e.message;}};
 }else{
  content.innerHTML=`<p>A world of golf, right in your browser. Every fairway is generated from a seed, so there is always somewhere new to play.</p><h3>The essentials</h3><p>Aim, choose a club, swing. Click anywhere on the course or the map to aim there, or turn the aim with the arrow keys; the floating marker says how far the spot is and what it leaves to the hole.</p><p>Press <strong>Swing</strong> to open the swing pad. Pull down from the gold line for the distance, then push up through it along the dashed aim line: where you finish says whether it starts left, straight or right, and how high. The spin ball beside it draws or fades the shot.</p><p>Every key is listed with this page, and in a round <kbd>?</kbd> shows them over the course. <kbd>Esc</kbd> pauses.</p><h3>Explore the course</h3><p>Press V, or Fly in the tool column, for free flight. Drag to look; W/A/S/D moves, R/F changes altitude, Shift boosts speed. Arrow keys turn the camera. Jump to any green with the hole selector, or click the full course map. Return to your ball without changing your round.</p><h3>Controller</h3><p>Connect a standard gamepad and press a button to enable it. Left stick aims and moves the aim point. The right stick swings: pull it down for the distance and push it up through the middle. The d-pad moves the spin ball and X / Square centres it; shoulders change clubs; Y / Triangle changes camera; B / Circle skips flight or closes a panel.</p><h3>Made to travel</h3><p><strong>Fairway.html</strong>, the file in the download, holds its scripts, styles and 3D renderer. Copy it anywhere and open it offline in a modern WebGL 2 browser. Your round saves automatically on this device; export it to move between browsers.</p><h3>The physics</h3><p>Real-time flight uses gravity, aerodynamic drag, spin-axis lift, spin decay, wind, altitude, surface-dependent bounce, and sloped roll. Flight is integrated at 240 Hz, independently of display refresh rate.</p><p class="note">This is a research-informed approximation, not a calibrated commercial ball-flight model. Ball-specific coefficients, turf response, and low-speed spin remain approximations. Trees collide at their trunks; foliage is visual.</p><p><a href="https://gsprogolf.com/GSProConnectV1.html" target="_blank" rel="noopener">Open Connect protocol</a> · <a href="https://github.com/digitalhand/openfairway" target="_blank" rel="noopener">OpenFairway research</a> · <a href="https://arxiv.org/abs/2302.02758" target="_blank" rel="noopener">Golf-ball bounce research</a></p>`;
  // REPORTING A PROBLEM, FOR SOMEBODY WHO WILL NEVER OPEN A CONSOLE.
  //
  // It sits in Help because that is where a person goes when something is
  // wrong, and it is one button because anything longer than one button does
  // not get used. The build, the machine, the GPU, the frame rate and the last
  // few errors are things a tester genuinely cannot report accurately from
  // memory -- half of them say Chrome and mean Edge, and nobody knows what
  // their GPU is called.
  //
  // The report is shown in the box as well as copied, so a browser that
  // refuses the clipboard is an inconvenience rather than a dead end, and so
  // that nobody has to take on trust what they are about to paste.
  content.insertAdjacentHTML('beforeend',`<h3>Report a problem</h3><p>Something looking wrong? This copies a short summary of your build, your machine and anything that has gone wrong, ready to paste into a bug report.</p><p class="note"><strong>Nothing is sent anywhere.</strong> Fairway makes no network requests at all. The text is put on your clipboard and shown below, and what happens to it after that is up to you.</p><button class="secondary" id="copyDiagnostic"><i data-lucide="clipboard-list"></i> Copy diagnostic</button><p class="note"><strong>Slow on this device?</strong> In a round, Measure this device stands the camera at four places on the hole you are on for about a minute, switching parts of the picture off one at a time, then puts it back. Leave the screen on while it runs. The diagnostic then carries what each part costs here.</p><button class="secondary" id="benchDevice"><i data-lucide="gauge"></i> Measure this device</button><p class="note"><strong>Speed going up and down?</strong> Watch this device keeps your view for a minute, flies the hole, rests the picture a few times and looks from above, about two and a half minutes, timing the device itself as it goes. The diagnostic then carries that, and how your last few minutes of play ran.</p><button class="secondary" id="watchDevice"><i data-lucide="activity"></i> Watch this device</button><label class="field" id="diagnosticField" hidden>Diagnostic<textarea id="diagnosticText" rows="12" readonly></textarea></label>`);
  $('copyDiagnostic').onclick=async()=>{
   let text;
   // Belt and braces: this is the button somebody presses when the app is
   // already misbehaving, so it must not be the thing that throws next.
   try{text=collectDiagnostic();}
   catch(e){text=`Fairway diagnostic could not be collected: ${e&&e.message?e.message:e}`;}
   $('diagnosticField').hidden=false;
   $('diagnosticText').value=text;
   $('diagnosticText').focus();$('diagnosticText').select();
   toast(await copyText(text)?'Diagnostic copied.':'Diagnostic ready \u2014 copy it from the box.');
  };
  $('benchDevice').onclick=()=>{runDeviceBench();};
  $('watchDevice').onclick=()=>{runDeviceWatch();};
  content.insertAdjacentHTML('beforeend',`<h3>Open source & credits</h3><p>Fairway is MIT licensed. Optional donations support development and are not required to play. Third-party components retain their own licenses.</p><details><summary>Project license</summary><pre class="license-text">${escape(projectLicense)}</pre></details><details><summary>Third-party licenses & credits</summary><pre class="license-text">${escape(thirdPartyNotices)}</pre></details>`);
 }
 // EVERY variant of the round panel is tabbed. Endless and the range both have
 // two sections rather than three, which dropped them under the threshold and
 // turned two tall panels into one long scroll -- and a mode dialogue that
 // scrolls where its neighbours tab reads as a different, worse screen.
 groupPanelContent(content,name==='round'||name==='library',name);
 // The 1.0 lobby: the same controls, moved into the mockup's three columns,
 // wearing the colours of the course being chosen (ui-lobby.js).
 lobbyBiome=null;
 // Launch monitor setup the same way: three steps and the status (ui-monitor-setup.js).
 monitorSetup=name==='monitor'?buildMonitorSetup(content,()=>({connected:monitorConnected,device:monitorDevice,armed:armSwitch,shot:latest?.shot})):null;
 // Camera & bay, Graphics and Sound from the menu: one settings screen (ui-settings.js).
 if(content.id==='drawerContent')buildSettings(content,{current:name,open:n=>{openPanel(n);if(n==='monitor')monitorReturn=()=>openPanel(name);}});
 // The studio's settings, from the menu or in the studio -- one screen:
 // categories, rows, what has changed, the landscapes as pictures, in the
 // colours of the landscape being shaped (ui-studio.js).
 studioSheet=name==='course'&&content.id==='drawerContent'
  ?buildStudioSheet(content,{changes:studioChanges,facts:()=>({holes:Number($('courseHoles')?.value)||settings.holes,yards:$('courseYards')?Number($('courseYards').value):settings.courseYards,seed:$('seed')?.value||settings.seed}),
   setup:()=>studioSetup,landscapes:seasonalBiomes(settings.biome).map(([key,b])=>({key,name:b.name,settings:{seed:'STUDIO-'+key,biome:key,holes:9}})),pictures:cardPictures}):null;
 if(studioSheet){lobbyBiome=studioBiome||settings.biome;applyHudPalette();}
 // Challenges, the course of the week and saved courses, the same way
 // (ui-menu-screens.js) -- not in the studio, whose sheet keeps its layout.
 if(content.id==='drawerContent'&&appMode!=='studio'){
  // Challenges in three steps, as Play (ui-menu-screens.js): the challenge, the golfers, the fixed rules.
  if(name==='round'&&challengeSetup)challengeSheet=buildChallenges(content,{rules:CHALLENGE_RULE_ROWS,
   who:challengeShown?.group?'WHO’S PLAYING · 2 TO 4':'WHO’S PLAYING · 1 TO 4',
   summary:()=>({name:challengeShown?.name,line:challengeShown?.line,golfers:[...content.querySelectorAll('#playerRows .seat')].map(seatLine)}),
   step:challengeStep,onStep:i=>{challengeStep=i;}});
  else if(name==='library')buildLibrary(content,{onNew:()=>{closePanel();openStudioSetup();}});
  // Each saved course's picture, drawn from its plan, a card at a time (course-picture.js).
  if(name==='library')cardPictures([...content.querySelectorAll('.course-pic[data-course]')].map(el=>({el,id:el.dataset.course,settings:findCourse(el.dataset.course)?.settings})).filter(x=>x.settings),240,96);
 }
 // Keys & help: topics, the page, its keys (round 14, ui-menu-screens.js).
 if(name==='help'&&content.id==='drawerContent')buildHelp(content,{keys:HELP_KEYS});
 // The driving range in two steps (ui-lobby.js), once the panel has its sections.
 if(name==='round'&&(rangeSetup||rangeMode))buildRangeSetup(content,{step:rangeSetupStep,onStep:i=>{rangeSetupStep=i;}});
 if(name==='round'){
  // Play, step by step (ui-lobby.js): every saved course and the course of the
  // week as cards with pictures, each with its biome, holes, par and length.
  const biomeName=b=>(BIOMES[b]?.name||b||'').toUpperCase();
  const lineOf=st=>{const p=planCourse(st);return `${biomeName(st.biome)} · ${p.holes.length} HOLES · PAR ${p.par} · ${Math.round(p.yards).toLocaleString()} YDS`;};
  const ws=weeklySettings(),wk=isoWeek();
  lobbySheet=buildLobby(content,{midRound:appMode==='play'&&!menuBackdrop&&!rangeMode,
   courses:listCourses().map(c=>({id:c.id,name:c.name,settings:c.settings,line:lineOf(c.settings)})),
   weekly:appMode==='play'?null:{name:suggestCourseName(ws),line:`WEEK ${wk.week} · ${lineOf(ws)}`,tag:`WEEK ${wk.week} · THE SAME FOR EVERYONE`,settings:ws,page:weeklyPage},
   game:appMode==='play'?'saved':lobbyGame,
   surprise:appMode==='play'||lobbyGame!=='surprise'?null:(s=>({name:suggestCourseName(s),line:lineOf(s),settings:s,onRoll:()=>{lobbySurprise=surpriseSettings();lobbyKeep=true;openPanel('round');}}))(lobbySurprise||=surpriseSettings()),
   friend:appMode==='play'?null:(r=>({name:r?`${r.name.toUpperCase()} · ${scoreText(sumScores(r.card))}`:'PLAY A FRIEND’S CARD',line:r?`${r.course.toUpperCase()} · ${r.holes} HOLES`:'PASTE THE CODE THEY SENT',ready:!!r&&!rivalProblem(r,{version:GAME_VERSION})}))(listRivals().find(x=>x.id===rivalPick)||listRivals()[0]),
   endless:appMode==='play'?null:{landscapes:seasonalBiomes(endlessLandscape).map(([key,b])=>({key,name:b.name,settings:{seed:'ENDLESS-'+key,biome:key,holes:9}})),landscape:endlessLandscape,
    onLandscape:k=>{endlessLandscape=k;lobbyBiome=k==='any'?null:k;applyHudPalette();},best:endlessBest(),pictures:cardPictures},
   onGame:v=>{lobbyGame=v;if(v!=='saved')lobbyCourse=v;else if(!findCourse(lobbyCourse))lobbyCourse=listCourses()[0]?.id||'';lobbyKeep=true;lobbyStep=1;openPanel('round');},
   pictures:cardPictures,step:lobbyStep,onStep:i=>{lobbyStep=i;},savedOpen:lobbySaved,onSaved:o=>{lobbySaved=o;},
   onCourse:v=>{lobbyCourse=v;lobbyBiome=v==='weekly'?ws.biome:v==='endless'?(endlessLandscape==='any'?null:endlessLandscape):v==='friend'?listRivals().find(r=>r.id===rivalPick)?.settings?.biome??null:v==='surprise'?lobbySurprise?.biome??null:listCourses().find(c=>c.id===v)?.settings?.biome??null;applyHudPalette();const del=$('roundDelete');if(del)del.hidden=!findCourse(v);
    const go=$('startRound');if(go){const say={weekly:['Play <small>THE COURSE OF THE WEEK</small>','Play the course of the week'],endless:['Start the run <small>HOLE 1</small>','Start an endless run'],friend:['Play <small>THE FRIEND’S CARD</small>','Play the friend’s challenge'],surprise:['Tee off <small>A NEW NINE</small>','Tee off on the surprise course']}[v]||['Tee off <small>HOLE 1</small>','Tee off'];go.innerHTML=say[0];go.setAttribute('aria-label',say[1]);}},
   golferLine:seatLine,
  });
 }
 wireSliders(content);icon();
}

// Laying a panel out for a wide, short sheet.
//
// Two earlier attempts were wrong in instructive ways. A four-column grid of
// FIELDS is the arrangement Baymard measured as slower and harder to interpret,
// and it separated notes from the controls they described. Packing whole
// SECTIONS into balanced columns fixed the pairing but not the scale: course
// settings came to 2177px of content in a 503px sheet, four screens of
// scrolling however neatly it was packed.
//
// So the big panels get tabs. One category at a time, each short enough to read
// without scrolling, which is what the research recommends for exactly this --
// a moderate-to-large number of setting groups.
// `.control-group` is a control as far as the walker is concerned: it gets a
// card of its own, and because the walker only ever looks at ROOT'S OWN
// CHILDREN the fields inside it are left alone rather than each being boxed
// again.
//
// `p.control-label` is the biome picker, the one control that is not a label
// at all -- a heading and a grid of buttons -- and so was the only setting
// on the panel with no box of any kind around it. Both selectors appear
// exactly once in this file and only there.
const CONTROL='label.check,label.field,.control-group,p.control-label';
// `.field-action` is part of a control that is not inside its label: the
// button beside the seed box (the layout picker's grid of shapes was another,
// until the shapes went at schema 54). It sat outside the card its control had
// been given, which showed most once descriptions moved INSIDE that card -- the
// card then looked complete with a piece of its own control stranded under it.
const ATTACHED='P.note,.research-label,.field-error,.course-plan,.option-grid,.field-action';
// .rh-results: Round complete holds the card itself and drops the status line,
// so without it the section had nothing wide and flowed into columns.
const WIDE='.score-table-wrap,.course-list,.players-list,.help-shortcuts,.match-status,.rh-results,textarea';
// What stays pinned above the sections: the sentence explaining the panel and
// the actions that apply to all of it.
const LEAD='.panel-intro,button,.split,.field-error';
const TAB_THRESHOLD=3;

// WHICH TAB A PANEL WAS ON, so a re-render puts you back on it. Every list
// action re-renders the whole panel -- deleting a saved round, renaming a course
// -- and without this each one threw you back to the first tab, which made
// renaming two courses in a row a chore and deleting two rounds a puzzle.
// Remembered per panel and by TITLE, not index, because the round panel's
// sections differ between play, endless and the range.
const panelTab={};
// Which card is being renamed, if any. Held here rather than in the DOM because
// renaming re-renders the whole panel, the way every other list action does.
let renamingCourse=null,renamingRound=null;
function groupPanelContent(root,tabAlways=false,panelName=null){
 // 1. A control absorbs whatever explains it, so the two can never be separated.
 for(const node of [...root.children]){
  if(!node.matches(CONTROL))continue;
  const card=document.createElement('div');
  card.className='control-card';
  node.replaceWith(card);card.append(node);
  let next=card.nextElementSibling;
  while(next&&next.matches(ATTACHED)){const take=next;next=next.nextElementSibling;card.append(take);}
 }
 // 1b. A TIP GOES INSIDE THE BOX HOLDING THE CONTROL IT EXPLAINS. Every one
 // of them opened outside its own card, under it, which is what made the
 // panel jump about when a description was shown.
 //
 // NOT done by adding `.tip` to ATTACHED above, which looks like the obvious
 // one-word fix and is a trap. Every control is emitted followed by its own
 // tip, so an absorbed tip would no longer END the absorption run -- and that
 // run ending is the only reason the course-length box stays a direct child of
 // the section, which is what its `column-span: all` depends on. Adding the
 // word would have swallowed the scorecard into the card above it.
 //
 // Paired by id instead: a tip is `tip-<key>` and its button carries
 // `data-tip="<key>"`, so this is exact and does not care about order. The
 // `contains` guard leaves alone the tips that are already inside a group,
 // where they sit under their own field rather than at the foot of the box.
 for(const t of [...root.querySelectorAll('p.tip')]){
  const owner=root.querySelector(`.hint[data-tip="${t.id.slice(4)}"]`);
  const box=owner?.closest('.control-card,.control-group,.course-plan');
  if(box&&!box.contains(t))box.append(t);
 }
 const first=root.firstElementChild;
 if(first&&first.tagName==='P'&&!first.classList.contains('note'))first.classList.add('panel-intro');

 // 2. Only a heading starts a section. The lead is the opening run of prose and
 // actions, which stays on screen whatever section is showing. It ends at the
 // first control, because a button below a field belongs to that field and
 // must not be lifted away from it.
 const lead=document.createElement('div');lead.className='panel-lead';
 const sections=[];let current=null,opening=null,leading=true;
 for(const node of [...root.children]){
  if(node.tagName==='H3'){
   current=document.createElement('div');current.className='panel-section';
   current.dataset.title=node.textContent.trim();
   current.append(node);sections.push(current);continue;
  }
  if(node.matches(WIDE))node.classList.add('panel-wide');
  if(current){current.append(node);continue;}
  if(leading&&node.matches(LEAD)){lead.append(node);continue;}
  leading=false;
  // Controls that arrive before any heading still deserve a column layout, so
  // they get an implicit section rather than piling into the lead row -- a
  // panel with no headings at all was otherwise laid out entirely by wrapping.
  if(!opening){
   opening=document.createElement('div');
   opening.className='panel-section';opening.dataset.title='Overview';
   sections.push(opening);
  }
  opening.append(node);
 }

 // An implicit section with nothing to show would be a tab that opens on an
 // empty sheet, so it is folded back into the lead instead.
 if(opening&&!opening.textContent.trim()&&!opening.querySelector('input,select,textarea,button,table')){
  lead.append(...opening.children);
  sections.splice(sections.indexOf(opening),1);opening=null;
 }

 for(const section of sections)
  if(section.querySelector('.panel-wide'))section.classList.add('panel-plain');

 root.textContent='';
 if(lead.children.length)root.append(lead);

 // 3. A panel with no headings of its own is a single unnamed section, and it
 // flows its own controls into columns. Wrapping it in another column context
 // would just trap the whole thing in one narrow strip.
 if(sections.length===1&&sections[0]===opening){root.append(opening);return;}

 // Few sections read fine side by side. Many need one at a time.
 if(sections.length<(tabAlways?2:TAB_THRESHOLD)){
  const columns=document.createElement('div');columns.className='panel-columns';
  for(const section of sections)columns.append(section);
  if(sections.length)root.append(columns);
  return;
 }
 const tabs=document.createElement('div');
 tabs.className='panel-tabs';tabs.setAttribute('role','tablist');
 const show=index=>{
  sections.forEach((section,i)=>{section.hidden=i!==index;});
  [...tabs.children].forEach((tab,i)=>{
   tab.classList.toggle('active',i===index);
   tab.setAttribute('aria-selected',String(i===index));
  });
  // A row of tabs wider than the screen scrolls sideways; the chosen one is
  // brought into it (the 1.0 polish: on a sideways phone the studio's last
  // menu, Trees & scenery, sat half off the screen when chosen). `nearest`
  // leaves a row already in view where it is.
  const on=tabs.children[index];
  if(on&&tabs.scrollWidth>tabs.clientWidth+1)on.scrollIntoView({block:'nearest',inline:'nearest'});
 };
 sections.forEach((section,i)=>{
  const tab=document.createElement('button');
  tab.className='panel-tab';tab.type='button';tab.setAttribute('role','tab');
  tab.textContent=section.dataset.title;
  tab.onclick=()=>{if(panelName)panelTab[panelName]=section.dataset.title;show(i);};
  tabs.append(tab);
  root.append(section);
 });
 root.insertBefore(tabs,sections[0]);

 // THE MODE BUTTON RIDES WITH THE TABS. "Start fresh round", "Start an endless
 // run", "Open the driving range" and "Grow this landscape" are the point of
 // their panels, and each used to sit at the bottom of one section -- so which
 // tab you were on decided whether you could see the way in at all. It is marked
 // with `data-panel-action` rather than found by `.primary`, because half a dozen
 // panels have a primary Save button that must stay exactly where it is.
 const action=root.querySelector('[data-panel-action]');
 if(action){action.classList.add('panel-action');tabs.append(action);}
 // A remembered tab that no longer exists falls back to the first one rather
 // than opening on nothing.
 const remembered=panelName?sections.findIndex(x=>x.dataset.title===panelTab[panelName]):-1;
 show(remembered>=0?remembered:0);
}

// Returns whether the save was generated by a different generator than this
// build. Every bound and type check for generation settings comes from the
// schema, so adding a control cannot leave a stale validator behind.
function validateSave(d){
 if(!d||!d.settings||!d.round)throw Error('Invalid Fairway save.');
 if(d.settings.style!==undefined&&!['realistic','cartoon','lowpoly','blueprint'].includes(d.settings.style))throw Error('Invalid Fairway save.');
 d.settings=migrateSettings(d.settings,Number.isInteger(d.schema)?d.schema:1);
 // Legacy three-hole rounds stored a hole count the generator never supported.
 if(d.settings.holes!==18)d.settings.holes=9;
 if(!d.settings.courseYards)d.settings.courseYards=d.round.holes*360;
 d.settings=validateSettings(d.settings);
 turfConfig(d.settings.turf);customizeClubs(d.settings.clubYardages);
 // The weather (weather.js) as a save or a room carries it: anything that is
 // not one of the choices reads as steady. A save with none keeps none.
 if(d.settings.weather!==undefined)d.settings.weather=weatherChoice(d.settings.weather);
 // The round's wind (schema 49): the save's own two numbers; a save, an
 // import or a room's record without them plays today's old 4 mph toward 65
 // degrees, never whatever the live round had (*THE ROUND'S WIND*).
 Object.assign(d.settings,keptWind(d.settings));
 if(![3,9,18].includes(d.round.holes)||!FORMATS.includes(d.round.mode)||!Array.isArray(d.round.players)||!d.round.players.every(p=>typeof p.name==='string'&&p.name.length<=24&&['A','B'].includes(p.team)&&['RH','LH'].includes(p.hand)))throw Error('Invalid players or format.');
 if(!d.round.positions?.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<20000&&Math.abs(p.z)<20000))throw Error('Invalid positions.');
 return d.generator!==(d.round?.endless?GENERATOR_VERSION:generatorFor(d.settings));
}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
// RED, AMBER, GREEN, or nothing at all. Off when no bridge is connected, so a
// player who never uses a monitor is not shown a permanently red light. Red is
// bridge-but-no-device, amber is device-but-no-ball, green is ball on the mat.
const monitorState=()=>!monitorConnected?'off'
 :!monitorDevice?'red'
 :monitorDevice.ballDetected?'green':'amber';
// THE MONITOR'S STATE, in words as well as colour, whenever a bridge is
// connected.
//
// THE LAUNCH MONITOR WINDOW (10 October 2026, the owner's design). Armed, every
// shot comes off the device, so the shot controls -- aim arrows, aim distance,
// power, shape, the shot button, even the tee -- decide nothing, and they go.
// In their place is a window of its own (#monitorPanel, "Launch monitor" in the
// layout) holding only what a player at the mat still needs: the ball light,
// the club the monitor is told about, Reconnect, and the Armed switch. The shot
// numbers are in the shot panel; aiming is the keyboard, the mouse and the map.
// It REPLACED a stripped-down version of the shot controls that kept the aim
// arrows and the distance box and offered "Hit by hand" in red: the Armed switch
// is the way back to the controls now, so Hit by hand went.
//
// Connected but NOT armed, the shot controls keep a slim strip at their top --
// the light and the same switch -- because that is where a player who has
// put the monitor down will look to pick it up again.
const MONITOR_WORDS={
 red:['No monitor','The bridge is running, but no device is talking to it'],
 amber:['Finding ball','Tee up the next one'],
 green:['Ready','Ball on the mat — hit when you are ready'],
};
// Which way of playing is in force: it decides the shot tiles, saved
// separately for each (shot-data.js) -- except on a phone, which has one set.
const playMode=()=>armed?'monitor':'hand';
let gridArmed=false;
// The ball light turning Ready while armed plays the monitor-ready chug, once
// per change (1.0 interface sounds, 17 October 2026).
let lastMonState=null;
function drawMonitorState(state){
 if(state==='green'&&lastMonState!=='green'&&armed)gameAudio?.ui?.('ready');lastMonState=state;
 const box=$('monState'),win=$('monitorPanel');if(!box||!win)return;
 // THE SHOT LINE GOES WITH THE WINDOW YOU PLAY FROM (*THE SHOT PANEL*): under
 // the light and its words in the monitor's window, under the monitor strip --
 // so at the top -- in the shot controls.
 if(armed!==gridArmed){
  gridArmed=armed;layout?.setVariant(playMode());
  const line=$('shotPanel');
  if(line)(armed&&!hud1?$('monText'):box).after(line);
 }
 // Arming switches to the monitor's own set of tiles, and their places.
 syncTileSet();
 box.hidden=state==='off'||armed;
 win.hidden=!armed;
 win.dataset.monitor=state;
 if(state!=='off'){
  const [title,text]=MONITOR_WORDS[state];
  // In a group, whose turn it is, so the golfer at the mat knows whether to hit
  // or to wait for someone on the Swing Meter.
  const who=round.players.length>1?`${round.player.name} is up · `:'';
  $('monTitle').textContent=title;$('monText').textContent=who+text;
  $('monStateTitle').textContent=title;
  $('monStateText').textContent=armSwitch&&playsWith(round.player)==='meter'
   ?`${round.player.name} is on the swing pad: the monitor waits for the next monitor golfer`
   :'Armed is off: the swing pad is yours';
 }
 for(const el of document.querySelectorAll('.mon-arm-input')){el.checked=armSwitch;el.disabled=!monitorConnected;}
}
// WHERE THE BRIDGE IS, remembered per device once a connection succeeds. With
// nothing remembered: a page the bridge served itself -- plain http, which is
// how a phone on the home network plays with a monitor -- came from the bridge,
// so the bridge is where it came from. Anything else (opened from disk, or on
// the computer) gets the bridge's own default. It used to be that default
// everywhere, which on a phone is the phone: 127.0.0.1 is always "this device".
const BRIDGE_KEY='fairway-bridge-url-v1';
function defaultBridgeUrl(){
 try{const saved=localStorage.getItem(BRIDGE_KEY);if(saved)return saved;}catch{}
 return location.protocol==='http:'&&location.host?`ws://${location.host}`:'ws://127.0.0.1:1922';
}
let lastBridgeUrl=defaultBridgeUrl();
function setConnection(connected){monitorConnected=connected;if(!connected)monitorDevice=null;$('connectionDot').classList.toggle('connected',connected);$('connectionLabel').textContent=connected?'Bridge connected':'Connect monitor';
 // THE BRIDGE DROPPED with a monitor golfer up: the switch goes off, the Swing
 // Meter comes up, and they are told so rather than left waiting for a ball the
 // game can no longer hear (spec 5).
 if(!connected){if(armed&&appMode==='play')toast('The launch monitor disconnected. Play this shot on the swing pad, or reconnect.');armSwitch=false;}
 updateHUD();}
function sendPlayer(){if(ws?.readyState===1)ws.send(JSON.stringify({type:'player',Player:{Handed:round.player.hand,Club:clubs[$('club').value].code},ready:armed&&!flight&&!round.holeComplete&&!round.scrambleSelection}));}
const seenShots=new Set();
function connectBridge(url){
 lastBridgeUrl=url||lastBridgeUrl;
 try{const parsed=new URL(url);if(!['ws:','wss:'].includes(parsed.protocol))throw Error('Use a ws:// or wss:// bridge address.');ws=new WebSocket(url);const socket=ws;const timer=setTimeout(()=>{if(socket.readyState===0){socket.close();toast('Bridge timed out. Start the local bridge, then reconnect.');}},6000);
 ws.onopen=()=>{clearTimeout(timer);seenShots.clear();try{localStorage.setItem(BRIDGE_KEY,url);}catch{}setConnection(true);sendPlayer();if(panel==='monitor')openPanel('monitor');toast('Bridge connected. Arm the monitor when you are ready.');};
 ws.onclose=()=>{clearTimeout(timer);if(ws===socket){ws=null;setConnection(false);if(panel==='monitor')openPanel('monitor');}};ws.onerror=()=>toast('Could not reach the bridge. Check that it is running on this computer.');
 ws.onmessage=e=>{let msg;try{msg=JSON.parse(e.data);if(msg.type==='status'){monitorDevice=msg.deviceConnected?(msg.device??{ready:false,ballDetected:false}):null;updateHUD();if(panel==='monitor'){$('monitorStatus').textContent=msg.deviceConnected?'Launch-monitor connector connected.':'Bridge connected; waiting for a device connector.';monitorSetup?.paint();}return;}if(msg.type==='shot'){const d=parseLaunchMessage(msg.payload),key=d?.device+':'+d?.id;let accepted=false,reason='Monitor is not armed.';if(!d)reason='No ball data.';else if(seenShots.has(key))reason='Duplicate shot.';else if(armed){endIntro('shot');accepted=takeShot(d);reason=accepted?'Shot accepted.':'Simulator busy; retry after current shot or hole.';if(accepted){seenShots.add(key);if(seenShots.size>1000)seenShots.delete(seenShots.values().next().value);}}socket.send(JSON.stringify({type:'ack',requestId:msg.requestId,accepted,reason}));if(!accepted)toast(reason);sendPlayer();}}catch(error){if(msg?.requestId)socket.send(JSON.stringify({type:'ack',requestId:msg.requestId,accepted:false,reason:error.message}));toast('Invalid monitor message: '+error.message);}};
 }catch(e){toast(e.message);ws=null;}
}
function followClub(){
 if(rangePlaced||!course||appMode!=='play'||flight)return;
 const c=clubs[$('club').value];if(!c)return;
 if(!aimTurned){defaultAim();return;}
 // Turned but not moved: keep the line, take the new club's carry along it
 // (or the pin's distance, for the putter and anything that reaches it).
 aimRange=c.code==='PT'?Math.max(.1,distance()):Math.min(c.carry*YARD,Math.max(1,distance()));
}
function cycleClub(delta){if(swing)return;const list=Object.keys(clubs);$('club').value=list[(list.indexOf($('club').value)+delta+list.length)%list.length];followClub();updateAim();updateHUD();sendPlayer();}
// THE FLYOVER: the hole's sweep alone, then back to the ball (makeFlyover;
// the owner, 17 December 2026): its pose is `done` at the sweep's end and the
// frame loop calls stopTour, which flies the camera back to the ball's view
// as Escape does. `sweep:false` is the old circle alone (the device watch's),
// which ends the same way after its lap. A renderer flight still
// running would draw over the Flyover's pose (it steps after this loop), so
// it is cancelled.
function startTour(opts={}){if(flight||dropState)return;endIntro('tour',false);cancelAdvance();closePanel();view.cancelFlight();tour={path:makeFlyover(course,course.world||world,{sweep:opts.sweep!==false,par:holePar(course)}),elapsed:0,frozen:null,camera:{...view.config},orbit:false,puttingRings:view.puttingRings?.visible};if(view.puttingRings)view.puttingRings.visible=false;Object.assign(view.config,{mode:'free',greenGrid:false,greenFlow:false,greenHeat:false});view.setGreenReading();view.aimLine.visible=view.aimRing.visible=false;view.wasFree=true;$('turnFlash').hidden=true;updateExplorer();drawRoundHud();toast('Hole flyover · Escape or Return to ball ends it.');}
function stopTour(){if(!tour)return;const camera=tour.camera;if(view.puttingRings)view.puttingRings.visible=tour.puttingRings;tour=null;Object.assign(view.config,camera);view.config.mode=playCameraMode('player',course,round.position);view.setGreenReading();view.setBall(round.position);view.flyCamera(round.position,aim);updateAim();updateExplorer();drawRoundHud();
 // The turn card, if the Flyover kept it back (flashTurn shows a turn once). A
 // frame later: a caller may be leaving the round.
 requestAnimationFrame(()=>flashTurn());}
function cameraMode(mode){if(flight)return;stopTour();if(view.config.mode!==mode)view.resetOrbit?.();view.config.mode=playCameraMode(mode,course,round.position);view.flyCamera(round.position,aim);updateExplorer();drawRoundHud();save();}
function bind(){
 // BACKING STORE AT THE DISPLAY'S OWN RATIO, not a hardcoded 2. On anything
 // sharper than 2x -- which is most laptops at a scaled resolution -- the map
 // was being drawn at less than native and then upscaled by the compositor,
 // so it was already soft before the green tile was magnified on top of it.
 // Capped at 3 because the gain above that is invisible and the fill cost is
 // not. `mapPixels` divides by the ratio it finds, so pointer input follows.
 new ResizeObserver(()=>{const r=Math.min(Math.max(globalThis.devicePixelRatio||1,1)*(hud1?Number(getComputedStyle($('app')).getPropertyValue('--hud-z'))||1:1),4),c=$('map'),w=Math.round(c.clientWidth*r),h=Math.round(c.clientHeight*r);if(w>0&&h>0&&(c.width!==w||c.height!==h)){c.width=w;c.height=h;drawMap(c,course,round.position,round.candidates,['free','overview'].includes(view.config.mode),view.camera.position,flight||dropState||computerUp()?null:aimPoint,view.elapsed);}}).observe($('map'));
 // The course card's menu button is gone from every mode -- the card reports the
 // hole, and a second way into the menu sitting on top of it was clutter beside
 // the nav that already does the job.
 // `data-panel` was REMOVED from this chip rather than relying on handler order.
 // The generic `[data-panel]` wiring runs later in setup and would have silently
 // clobbered this one; an explicit handler with no attribute cannot be beaten by
 // whatever order the file happens to be in. On a course it still opens the
 // scorecard; on a practice ground there is no scorecard, so it opens the active
 // golfer's shots.
 $('scoreNav').onclick=()=>{
  if(rangeMode)openShotList(round.active);
  else guardStudio(()=>openPanel('score'));
 };
 $('shotListClose').onclick=closeShotList;
 $('shotList').onclick=e=>{if(e.target===$('shotList'))closeShotList();};
 $('menuNav').onclick=()=>guardStudio(openMenu);
 $('menuContinue').onclick=continueRound;
 $('menuPlay').onclick=()=>openPanel('round');
 $('menuAgain').onclick=async()=>{
  const last=lastPlay(localStorage,{hasCourse:id=>!!findCourse(id)});
  if(!last){openPanel('round');return;}
  try{
   if(last.kind==='weekly')await startWeeklyRound(last.group);
   else if(last.kind==='endless')await startEndlessRun(last.group);
   else if(last.kind==='saved'){const c=findCourse(last.courseId);await startRoundOn(c.settings,last.group,c.name);}
   else{const s=surpriseSettings(),name=suggestCourseName(s);await startRoundOn(s,last.group,name);toast(`“${name}”, built just now.`);}
  }catch(e){toast(e.message);openPanel('round');}
 };
 $('menuStudio').onclick=()=>openStudioSetup();
 $('menuCourses').onclick=()=>openPanel('library');
 // The Fairway Tour's hub: the active tour, or the ways to start one.
 if($('menuOnline'))$('menuOnline').onclick=()=>{if(flight){toast('Finish the current shot first.');return;}onlineError='';openPanel('online');};
 if($('menuTour'))$('menuTour').onclick=()=>{if(flight){toast('Finish the current shot first.');return;}tourView=fwTour()?'hub':'start';openPanel('tour');};
 $('menuProfile').onclick=()=>{renamingProfile=false;viewingProfile=profiles?.main??null;openPanel('profile');};
 $('menuHelp').onclick=()=>openPanel('help');
 // The row under the pointer takes the focus, so one row is lit, never two.
 document.querySelectorAll('#mainMenu .menu-tile').forEach(b=>b.addEventListener('pointerenter',()=>{if(!b.hidden&&document.activeElement!==b)b.focus({preventScroll:true});}));
 $('menuCamera').onclick=()=>openPanel('camera');
 $('menuMonitor').onclick=()=>{monitorReturn=null;openPanel('monitor');};
 $('menuGraphics').onclick=()=>openPanel('graphics');
 $('menuSound').onclick=()=>openPanel('sound');
 // FULL SCREEN FROM THE MAIN MENU (the owner, 18 December 2026, after playing
 // on an Android handheld, where the browser's bars take a strip of a small
 // screen: "Can we add a "fullscreen" button at the main menu?"). Until then
 // the only full screen buttons were in the round's tool column, the studio's
 // and the Esc list. The click itself is what a browser needs to allow it, so
 // nothing is remembered: a browser never enters full screen on its own at
 // the next open. Hidden where it cannot happen (#app.no-fullscreen, an
 // iPhone). Its arrows follow what the screen IS, not what was clicked: Esc, a
 // phone's back gesture and the other three buttons change it too. The words
 // stay "Full screen" both ways: "Exit full screen" is about 30 px longer
 // and drops the fourth link onto a line of its own in the menu's 560 px
 // column. NOT KNOWN: a controller's A (menuPad's scripted click), which a
 // browser may refuse full screen for; toggleFullscreen then says so.
 $('menuFullscreen').onclick=()=>toggleFullscreen();
 const menuFullSays=()=>{const on=!!document.fullscreenElement,b=$('menuFullscreen');b.dataset.full=on?'1':'0';b.setAttribute('aria-pressed',String(on));};
 document.addEventListener('fullscreenchange',menuFullSays);menuFullSays();
 $('studioSettings').onclick=()=>panel==='course'?closePanel():openPanel('course');
 $('studioRegenerate').onclick=()=>regenerateStudio();
 $('studioSave').onclick=()=>{if(panel)closePanel();askCourseName();};
 // THE KEY LIST (?), from the one table (keys.js).
 {const dl=$('keysHelp')?.querySelector('dl');if(dl)dl.innerHTML=ROUND_KEYS.map(k=>`<div><dt>${k.keys.map(c=>`<kbd>${escape(c)}</kbd>`).join('')}</dt><dd>${escape(k.words)}</dd></div>`).join('');}
 $('studioExit').onclick=()=>returnToMenu();
 // THE STUDIO BAR RIDES ABOVE AN OPEN PANEL. Both are pinned to the bottom of
 // the course, the bar one layer up, so until 12 October 2026 any panel opened
 // in the studio -- Settings, Save course, the menu's own -- had its lowest
 // rows and buttons under the bar. Hiding the bar was rejected: Regenerate is
 // the button the Settings panel tells you to press, and it has to be in reach
 // while the sliders are. So the bar is lifted by the panel's height. Where the
 // space left above the panel cannot hold the bar (a phone on its side), the
 // bar drops its caption and button words (`compact`) rather than leaving the
 // screen. Written a frame later, not inside the observer, for the reason
 // layout.js gives (*Written a frame LATER*).
 {
  let pending=0;
  // COURSE STUDIO'S SETTINGS TAKE THE PLAY AREA (the owner, 15 October 2026),
  // all but a strip at the top for this bar: its Regenerate stays in reach, as
  // above. The strip is the bar's own FULL height (measured with `compact` off)
  // plus its 18px gap and 10px of air, so the bar lands exactly above the
  // sheet and never needs `compact` (which trips under 26px to spare). With no bar (the setup sheet over the menu) the
  // sheet goes to the top of the course, as the stylesheet has it.
  //
  // MEASURED FROM WHERE THE COURSE STARTS, not assumed. The sheet's `top` is
  // counted from its containing block, which the browser reports as the page,
  // not #world: the first version wrote the bar's height alone and slid the
  // sheet under the top bar, the studio bar shrunk to icons above the screen.
  // So the course's top is found from the sheet's own box, and `k` undoes the
  // interface zoom between drawn pixels and CSS ones.
  const lift=()=>{pending=0;const bar=$('studioBar'),d=$('drawer');
   bar.classList.remove('compact');
   let room='';
   // RETIRED IN ROUND 13: the settings no longer leave a strip for the bar.
   // On every screen they are the whole-screen sheet with their own Grow this
   // landscape, and the bar steps aside while any sheet is open (ui-sheets.css,
   // round-hud.css); `room` stays empty, which also clears a strip an older
   // build left on the element.
   if(d.style.top!==room)d.style.top=room;
   if(bar.hidden)return;
   const by=d.hidden?0:d.offsetHeight;
   bar.style.setProperty('--panel-lift',by+'px');
   bar.classList.remove('compact');
   if(by&&$('world').clientHeight-by-bar.offsetHeight<26)bar.classList.add('compact');};
  const soon=()=>{if(!pending)pending=requestAnimationFrame(lift);};
  const watch=new ResizeObserver(soon);
  for(const id of ['world','drawer','studioBar'])watch.observe($(id));
 }
 // Straight into the studio rather than dropping the user on the menu to click
 // again. The worlds stay separate because enterStudio grows its own.
 const toStudio=()=>{closeMenuDrop();if(appMode==='studio'){closePanel();return;}
  if(appMode==='play')return guardRound(()=>{closePanel();openStudioSetup();});
  openStudioSetup();};
 const toPlay=()=>{closeMenuDrop();if(appMode==='studio')return returnToMenu();if(appMode==='play'){closePanel();return;}returnToMenu();};
 $('dropStudio').onclick=toStudio;$('dropPlay').onclick=toPlay;
 $('dropMenu').onclick=()=>{closeMenuDrop();returnToMenu();};
 for(const [id,name] of [['dropLibrary','library'],['dropGraphics','graphics'],['dropSound','sound'],['dropHelp','help']])
  $(id).onclick=()=>{closeMenuDrop();openPanel(name);};
 $('menuNav').onclick=e=>{e.stopPropagation();toggleMenuDrop();};
 document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{monitorReturn=null;openPanel(b.dataset.panel);});$('clockButton').onclick=e=>{e.stopPropagation();toggleClockPop();};document.addEventListener('click',e=>{if(!$('clockPop').hidden&&e.target.isConnected&&!e.target.closest('.sim-time,.popup[data-popup=settings]'))toggleClockPop(false);if(!$('menuDrop').hidden&&!e.target.closest('.menu-wrap'))closeMenuDrop();});$('closeDrawer').onclick=panelBack;$('drawerBackdrop').onclick=closePanel;document.querySelector('.brand').onclick=e=>{e.preventDefault();returnToMenu();};bindSwingInput();$('skipFlight').onclick=finishShot;
 // A MULLIGAN TAKES BACK ONE SHOT, AND ONE TRACER WITH IT.
 //
 // `holeTrails.pop()` before `loadCourse()` did nothing at all: `loadCourse`
 // calls `resetTrails()`, which empties the list -- it is the routine that grows
 // a NEW HOLE, and on a new hole no shot has been hit yet. A mulligan is not a
 // new hole. Every tracer from before the shot being taken back is still a shot
 // that was played, and the hole summary has to show them.
 //
 // Kept across the reload rather than moved out of `loadCourse`'s way: the reset
 // is right for every other caller, and this is the one place that has to put
 // something back afterwards.
 $('mulligan').onclick=()=>{
  if(flight||dropState)return;
  if(challenge){toast('No mulligans in a challenge: every ball counts.');return;}
  // A shared round is taken back for nobody (online play, PLACED).
  if(online?.phase==='playing'){toast('No mulligans online: every ball counts for the whole group.');return;}
  cancelAdvance();
  const keptTrails=holeTrails.slice(0,-1),keptShots=Math.max(0,practiceShots-1);
  if(!round.mulligan())return;
  // Its marks go back with it (part 2b), keyed from the round put back --
  // whoever is up again, at the stroke taken back (never `lastShot`, stale
  // after a second mulligan in a row). The re-hit's ids are the same ones.
  shotMarks.removeShot(marksShot({hole:round.hole,key:strokeKey(round),player:round.player.name}));
  // The shot's record for a friend's challenge goes back with it.
  if(shotLog.uid===round.uid&&shotLog.list.at(-1)?.hole===round.hole)takeBackShot(shotLog.list);
  // The ball taken back belongs to whoever is up again now.
  // ...and so does any XP it earned (progression.js `takeBack`); the hole's own
  // XP follows the card on the next save.
  {const prof=rangeMode?null:profileOf(round.player);if(prof){tallyMulligan(prof);takeBack(prof,`${round.uid}:h${round.hole}:`,round.stroke);storeProfiles(profiles);}}
  closePanel();loadCourse();save();
  holeTrails=keptTrails;practiceShots=keptShots;
  view.setShotHistory?.(visibleTrails());
  view.setTrail([]);
  if(round.scrambleSelection)openPanel('score');
  toast('Mulligan taken. Previous lie, player and scores restored.');
 };
 $('replayShot').onclick=()=>replayShot();
 $('nextHoleBar').onclick=()=>{if(!round.holeComplete||flight)return;if(round.finished)openPanel('score');else advanceHole();};
 for(const [id,key] of [['readSlope','greenGrid'],['readFlow','greenFlow'],['readHeat','greenHeat']])
  $(id).onclick=()=>{gameAudio?.ui?.('toggle');view.config[key]=!view.config[key];view.config.readingChosen=true;view.setGreenReading();updateHUD();save();};
$('activeTee').onchange=()=>{if(flight||dropState||round.holeComplete)return;const pristine=round.strokes.every(n=>n===0)&&Object.values(round.scrambleShots).every(n=>n===0)&&!round.candidates.length;round.tee=$('activeTee').value;if(pristine){round.teePlaced=false;round.placeTee(playTees(course));setUpTurn();}else{updateHUD();toast('Tee preference saved for the next hole.');}save();};$('pickPrev').onclick=()=>stepPick(-1);$('pickNext').onclick=()=>stepPick(1);
 $('reliefTake').onclick=()=>{const o=reliefList[reliefChoice];if(o)takeReliefOption(o);};
 $('reliefCloser').onclick=()=>moveReliefBack(-10*YARD);$('reliefFurther').onclick=()=>moveReliefBack(10*YARD);
 // THE KEYBOARD CHOOSES TOO, ahead of the game's own keys: while relief is
 // waiting there is no shot to aim, so the arrows step through the options and
 // Enter takes the one shown -- the same keys a controller's d-pad sends.
 window.addEventListener('keydown',e=>{
  if($('reliefBar').hidden||!reliefList.length||e.target?.closest?.('input,select,textarea'))return;
  const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.code];
  if(step){reliefChoice=(reliefChoice+step+reliefList.length)%reliefList.length;showRelief();}
  else if(e.code==='Enter'||e.code==='NumpadEnter'){const o=reliefList[reliefChoice];if(o)takeReliefOption(o);}
  else return;
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 $('pickAccept').onclick=()=>{if(!round.scrambleSelection)return endPick();
  // ONLINE, THE TEAM'S FIRST GOLFER CHOOSES (online/referee.js pickerSeat),
  // on whichever machine plays them; a guest's choice goes to the host.
  if(online?.phase==='playing'){const s=pickerSeat(round);
   if(!seatHere(s)){toast(`${round.players[s]?.name||'The team'} chooses the team’s ball.`);return;}
   if(online.role==='guest'){if(!online.session.pick({seat:s,hole:round.hole,index:pickIndex})){toast(ONLINE_NOT_SENT);return;}endPick();toast('Ball chosen: sent.');return;}}
  try{const carded=cardedSeats();round.chooseScramble(pickIndex,course.pin);announceHoleOut(carded);afterSelection();}catch(e){toast(e.message);}};
 $('simDrop').onclick=beginDrop;$('confirmDrop').onclick=confirmDrop;$('cancelDrop').onclick=cancelDrop;$('dropAtGreen').onclick=()=>previewDrop({x:course.pin.x+2*YARD,z:course.pin.z});for(const id of ['dropX','dropZ'])$(id).oninput=()=>previewDrop({x:dropState.origin.x+Number($('dropX').value)*YARD,z:dropState.origin.z+Number($('dropZ').value)*YARD},false);$('resetLayout').onclick=()=>{resetTilePlaces();resetHudPlaces();toast('The map and the shot numbers are back where they started.');};$('menuRange').onclick=()=>{if(flight){toast('Finish the current shot first.');return;}guardRound(()=>openRangePanel());};
 // The lab is driven from the console. Everything it does goes through the same
 // shot path the game uses, so anything watched here is the real behaviour.
 window.lab={
  // The version a friend's challenge must match (smoke journey friend-challenge).
  version:GAME_VERSION,
  // The online room as the smoke journey `online` reads it.
  // A relay on this machine for this page, until it is closed (smoke
  // `online`): players never see or set the built-in one.
  relay:url=>{testRelay=String(url||'');return relayAddress();},
  // How long a guest waits for a lost host before being offered to leave
  // (smoke `online-host-gone` shortens the two minutes).
  onlineGiveUp:ms=>{if(Number.isFinite(ms)&&ms>0)ONLINE_GIVE_UP_MS=ms;return ONLINE_GIVE_UP_MS;},
  online:()=>online?{drops:online.link?.drops,lastClose:online.link?.lastClose,member:online.member,seatNext:online.seatNext?[...online.seatNext]:undefined,role:online.role,phase:online.phase,status:online.link?.status,knocks:(online.knocks||[]).map(k=>k.name),seats:round?.players?.map(p=>p.online||null),hole:round?.hole,finished:!!round?.finished,relief:round?.relief?.player??null,cards:round?.cards,net:round?.net?.strokes??null,choosing:!!round?.scrambleSelection,mode:round?.mode,teams:round?.players?.map(p=>p.team),computers:round?.players?.map(p=>isComputer(p)),picker:round?.scrambleSelection?pickerSeat(round):null}:null,
  // A ball moved to `metres` from the pin, on its line, so a journey can hole
  // out without playing the hole (smoke `online`); saved, so an online host
  // sends it. A bench tool: no player reaches it.
  nearPin:(seat=round.active,metres=.3)=>{
   if(appMode!=='play'||flight||!course||round.holeComplete||!round.positions[seat])return null;
   const p=course.pin,b=round.positions[seat],d=Math.hypot(b.x-p.x,b.z-p.z)||1;
   round.positions[seat]={x:p.x+(b.x-p.x)/d*metres,z:p.z+(b.z-p.z)/d*metres};
   save();if(!round.relief&&!round.scrambleSelection)setUpTurn();
   return round.positions[seat];
  },
  // THE BENCH IS THE DRIVING RANGE. The lab used to be its own mode with its own
  // flat green; that mode is gone and the range does the job -- it is flat, its
  // green moves to a stated number, and Lab tools sets its firmness and speed.
  // So everything here runs against the loaded course, which on the range is
  // the bench. `open` is simply "go to the range".
  open:(options={})=>enterRange(options),
  // A COURSE BUILT TO ORDER, FOR MEASUREMENT.
  //
  // `tools/profile.mjs` drives this instead of clicking through the menus, so
  // the profiler keeps working when the menus are rearranged -- which they are,
  // often. It goes through `startRoundOn`, the same path Play and Saved
  // courses take, so what gets measured is what gets played. Resolves when the
  // world is built and the first frame can be drawn.
  // `group` replaces the lone golfer -- the smoke journey `skins` plays two.
  // A CHALLENGE for a group, as the Challenges screen starts one -- so the
  // smoke test can play a head-to-head, which needs two golfers. `players`
  // like the group editor's ({name, team, hand}).
  challenge:(id,players,{week=false}={})=>{const def=challengeDef(id);if(!def)throw Error(`No challenge called ${id}.`);
   const group=challengeGroup(players);new Round(group);
   if(def.who==='group'&&players.length<2)throw Error(`${def.name} is for two to four golfers.`);
   return def.where==='round'?startGoalRound(def,group):startChallenge(id,group,{week});},
  // The seed the next fresh Endless run takes (the smoke run's
  // --endless-seed): pin, then press Start an endless run as a player does.
  pinRun:seed=>{pinnedRun=String(seed);},
  // Measure this device (device-bench.js), as Report a problem's button runs
  // it; resolves with the figures, or null where it cannot run.
  bench:()=>runDeviceBench(),
  watch:()=>runDeviceWatch(),
  // The diagnostic's text, as Copy diagnostic makes it.
  diagnostic:()=>collectDiagnostic(),
  // A BUILT course's file handed in as bytes, kept as an import keeps it; the
  // hash it answers is what lab.course({built}) plays (tools/freeze-capture.mjs).
  built:async bytes=>(await builtStore.put(new Uint8Array(bytes))).hash,
  // Its wind is the one it is handed, else today's old 4 mph toward 65
  // degrees, never a drawn one (PLACED): captures, benches and smoke compare
  // a build with the one before it on the same air.
  course:(overrides={},group)=>startRoundOn({...DEFAULT_COURSE,season:'summer',...overrides},
   // `hand` like every group the editor builds: a save without it is refused on
   // reload (validateSave), so a lab round could never be continued.
   group||{players:[{name:'Bench',team:'A',hand:'RH'}],mode:'stroke',tee:'blue'},undefined,
   // Summer unless the call names a season (captures, frame-ab --season):
   // never the pick stored on this device, so two machines compare alike.
   {...roundAir('lab',{lab:overrides}),season:overrides.season??'summer'}),
  // WEATHER WITHOUT A CONTROL (piece 2, step C5c; smoke `weather-wind`): the
  // round in play switched to a weather choice, 'steady' taking the key away
  // as a round that never had one. The lab's only: no menu offers weather
  // until step C6. Answers the choice, whether weather is on here, the seed.
  weather:choice=>{
   if(choice!==undefined){if(weatherChoice(choice)==='steady')delete settings.weather;else settings.weather=weatherChoice(choice);playsLikeKey='';targetKey='';updateHUD();}
   return {weather:weatherChoice(settings.weather),on:weatherHere(),seed:weatherSeed()};
  },
  // The wind as the round screen shows it for the stroke about to be played
  // (the chip's number, the arrow's compass bearing), that stroke's key and
  // wind, the course's own, and the wind the last shot was flown in.
  wind:()=>{const w=windFor(),chip=document.querySelector('#rhSubs [data-sub="wind"]')?.textContent??'';
   return {shown:{mph:Number(chip.match(/[0-9]+/)?.[0]??NaN),direction:arrowWind},stroke:{...strokeKey(round)},wind:w.wind,windDirection:w.windDirection,
    course:{wind:settings.wind,windDirection:settings.windDirection},flown:lastShot?.flownWind?{...lastShot.flownWind,stroke:{...lastShot.key}}:null};},
  // Which view the camera is in, so a run can state what it measured rather
  // than assuming. 'player' is down at the ball; 'overview' is the whole hole
  // and is much the heavier of the two.
  view:(mode)=>{if(mode)cameraMode(mode);return view?.config?.mode;},
  // THE CAMERA, PUT EXACTLY SOMEWHERE -- so a before and an after are the same
  // picture. {x, z, height (above the ground there), yaw, pitch} in world metres
  // and degrees, or {hole, along, across, height, look: 'pin' | 'tee' | yaw} in
  // that hole's own frame (along from the tee, across to the right). Free
  // camera; returns the pose it used. `look: 'sun'` faces the sun's bearing and
  // `pitch: 'sun'` tilts to 12 degrees under it, so the sun sits in the top of
  // the frame with the land below -- the view the god rays cost the most in,
  // and the one the profiler's `sun` group measures.
  camera:(o={})=>placePose(o),
  // Straight to a hole's tee (0-based), for measuring from more than the first.
  hole:(n)=>{if(flight||round.endless||!world?.holes[n])return round.hole;round.hole=n;loadCourse();return round.hole;},
  // A HOLE'S INTRODUCTION for captures and frame measurements (piece 5,
  // part 3): `intro({at})` starts it on the current hole (fresh or not, the
  // switch on or off) and holds it at `at`, 0 to 1 of the sweep, until
  // `intro(null)` lets it run on. `introState()` is {state, t (seconds into
  // the sweep), seconds (the sweep's length), card (shown)}.
  intro:(o)=>{
   if(o===null){introHold=null;if(introFlight&&intro.state!=='waiting')introFlight.frozen=false;return window.lab.introState();}
   if(!intro.busy()&&!requestIntro(true))return window.lab.introState();
   introHold=Math.max(0,Math.min(1,Number(o?.at)||0));
   return window.lab.introState();
  },
  // (`fromBall`, the camera's distance from the ball in metres, is smoke's
  // check that a skip lands on the address view. `eye` and `look`, world
  // metres, as last drawn: tools/capture/intro.mjs writes them down and
  // tools/frame-ab.mjs --intro puts a build without the introduction at the
  // same picture.)
  introState:()=>({state:intro.state,t:introFlight?Math.min(introFlight.elapsed,introFlight.path.sweepSeconds):0,seconds:introFlight?.path.sweepSeconds??0,card:$('holeIntro')?.hidden===false,
   fromBall:view?.camera&&course?(p=>Math.hypot(view.camera.position.x-p.x,view.camera.position.z-p.z))(course.toWorld(round.position)):null,
   eye:view?.camera?(p=>({x:+p.x.toFixed(3),y:+p.y.toFixed(3),z:+p.z.toFixed(3)}))(view.camera.position):null,look:view?.look?(p=>({x:+p.x.toFixed(3),y:+p.y.toFixed(3),z:+p.z.toFixed(3)}))(view.look):null}),
  // THE FLYOVER for captures and frame measurements (piece 5, part 4):
  // `flyover({at})` starts it on the current hole (or, already on, holds it
  // again) frozen at `at` seconds (0 to its duration, the sweep's seconds;
  // held, it does not end); `flyover(null)` ends it. `flyoverState()` is {on,
  // t (seconds), duration, phase ('sweep'; 'circle' for the device watch's),
  // sweepSeconds, eye, look}. (Until 17 December 2026 `at` could also name
  // 'join' or 'circle', the phases after the sweep then.)
  flyover:(o)=>{
   if(o===null){if(tour)stopTour();return window.lab.flyoverState();}
   if(!tour&&appMode==='play')startTour();
   if(!tour)return window.lab.flyoverState();
   const p=tour.path,at=o?.at;
   tour.frozen=tour.elapsed=Math.max(0,Math.min(p.duration,Number(at)||0));
   return window.lab.flyoverState();
  },
  flyoverState:()=>{const p=tour?.path,q=p?.pose(tour.elapsed),v=q=>q?{x:+q.x.toFixed(3),y:+q.y.toFixed(3),z:+q.z.toFixed(3)}:null;
   return {on:!!tour,t:tour?tour.elapsed:0,duration:p?.duration??0,phase:q?.phase??null,sweepSeconds:p?.sweepSeconds??0,eye:v(view?.camera?.position),look:v(view?.look)};},
  // THE MENU'S PASS (piece 5, part 4), in the menu only: `menuPass({at})`
  // holds it at `at`, 0 to 1 of the pass, its dark clear; `menuPass({circle:
  // degrees})` puts the camera on the old circle at that angle (its radius,
  // height, look and line clearing), for the frame measurement only;
  // `menuPass(null)` lets the pass run on from where it is. `menuPassState()`
  // is {on, t (seconds into the loop), duration (the pass's seconds, the
  // fade's hold not counted), fade, eye, look, circle, seed, biome}.
  menuPass:(o)=>{
   if(appMode!=='menu'||!menuBackdrop||!view?.course)return window.lab.menuPassState();
   if(!menuPass||menuPass.course!==view.course)menuPass=newMenuPass(view.course,view.world||world);
   if(o===null){menuPass.hold=null;menuPass.circle=null;}
   else if(o&&o.circle!=null&&Number.isFinite(Number(o.circle))){menuPass.circle=Number(o.circle);menuPass.hold=null;}
   else{menuPass.hold=Math.max(0,Math.min(1,Number(o?.at)||0));menuPass.circle=null;}
   passBackdrop(0);
   return window.lab.menuPassState();
  },
  menuPassState:()=>{const m=menuPass,v=q=>q?{x:+q.x.toFixed(3),y:+q.y.toFixed(3),z:+q.z.toFixed(3)}:null;
   return {on:!!m&&appMode==='menu'&&menuBackdrop,t:m?m.t:0,duration:m?.path.duration??0,fade:menuFadeShown,eye:v(view?.camera?.position),look:v(view?.look),circle:m?.circle??null,
    seed:backdropRun?.seed??null,biome:menuBackdrop?(view?.world?.settings?.biome??backdropRun?.settings?.biome??null):null};},
  // A MENU BACKDROP ON A NAMED LANDSCAPE (piece 5, part 4; lab only): grows
  // the menu's showcase hole the menu's own way (growBackdrop, then
  // loadMenuBackdrop) on `biome` (a landscape key: 'redwood', 'parkland',
  // 'dmountain') and, if given, `seed`, and starts the pass at 0. Resolves,
  // with menuPassState(), once the hole is grown, the menu open and the
  // view no longer readying its programs.
  menuBackdrop:async({biome,seed}={})=>{
   labBackdrop={biome,seed};
   try{await growBackdrop();}finally{labBackdrop=null;}
   for(let i=0;i<600&&view.readying;i++)await new Promise(r=>requestAnimationFrame(r));
   if(menuPass){menuPass.t=0;menuPass.hold=null;menuPass.circle=null;}
   return window.lab.menuPassState();
  },
  // null on any field hands it back to the previous value.
  launch:(over={})=>{labLaunch={...labLaunch,...over};syncLabTool();return {...labLaunch};},
  strike:(over={})=>labStrike(over),
  firmness:value=>labFirmness(value),
  // The cosmetic skip of a rolling ball (roll-hop.js): on, off, or ask.
  rollHop:(on)=>{if(on!==undefined)ROLL_HOP.enabled=!!on;return ROLL_HOP.enabled;},
  // A BALL INTO TROUBLE, ON PURPOSE, for testing penalty relief. The path runs
  // straight from the ball to the nearest water on this hole, or out across the
  // nearest boundary, and goes through the same `finishShot` a struck ball does --
  // so what gets tested is the relief a player is offered, not a copy of it.
  // Returns the relief waiting in the round, or null when there is no such
  // trouble here or a ball cannot be hit right now.
  trouble:(kind='water')=>{
   if(appMode!=='play'||rangeMode||flight||dropState||round.relief||round.holeComplete||round.scrambleSelection||round.finished)return null;
   const from={...round.position};let target=null;
   if(kind==='water'){let best=Infinity;for(let x=-300;x<=300;x+=3)for(let z=-150;z<=900;z+=3){if(course.surface(x,z)!=='water')continue;const d=Math.hypot(x-from.x,z-from.z);if(d<best){best=d;target={x,z};}}}
   else for(let t=1;t<4000&&!target;t++)if(outOfBounds(course,from.x+t,from.z))target={x:from.x+t,z:from.z};
   if(!target)return null;
   const length=Math.hypot(target.x-from.x,target.z-from.z),n=Math.max(2,Math.ceil(length/2)),points=[];
   for(let i=0;i<=n;i++)points.push({x:from.x+(target.x-from.x)*i/n,y:course.height(from.x+(target.x-from.x)*i/n,from.z+(target.z-from.z)*i/n),z:from.z+(target.z-from.z)*i/n});
   const result={points,end:{...points[n]},carry:length,total:length,apex:0,time:2,landingSpeed:20,descentAngle:30,skid:0,holed:false,lipped:false,
    hazard:kind==='water'?'Water':'Out of bounds',treeHits:0,homeHits:0,onGreen:false};
   const shot={origin:from,aim,speed:30,vla:12,hla:0,spin:3000,spinAxis:0};
   latest={shot,result,player:round.player.name,typed:true};priorShot=lastShot;lastShot={...latest,hole:round.hole,putting:false,aim,club:'Lab'};
   flight={result,elapsed:0,index:0,origin:from,record:lastShot};playRecorder.event('shot');
   finishShot();
   return round.relief?{...round.relief,options:reliefList.map(o=>({id:o.id,penalty:o.penalty,spot:o.spot}))}:null;
  },
  // THE SHOT'S MOMENTS ON DEMAND (piece 5, part 1), through the code a real
  // shot uses: the strike's `hitEffects` for the sand blast, `contactMoment`
  // for the others. `options` {x, z, speed, aim} in the hole's own frame;
  // the ball's place, the current aim, 30 m/s for the blast and 15 for a
  // landing or a splash by default -- and 2 for a plop, which is a ball
  // rolling in under the splash's 4 m/s (a faster one is a splash).
  // Part 2a: 'turf-land' lands a ball (15 m/s) on whatever ground is at x, z
  // (null where it throws nothing: path, rock, a fast cup contact), 'divot'
  // strikes a 7 iron (30 m/s) from it. 'cup-drop' shakes the flagstick as a
  // ball dropping in beside it would (a pin-in 'cup' contact at the hole's
  // pin, whatever x, z say), tipping first away from `from` ({x, z}; the
  // ball's place by default), with `shake` {amp, hz, life}; null when the
  // stick is lifted out.
  // Returns {kind, grains, dust, rings, life, pelt, surface}, or null.
  moment:(kind,o={})=>{
   if(appMode!=='play'||!course||!view.course)return null;
   const at=round?.position??course.tee,x=o.x??at.x,z=o.z??at.z;
   if(kind==='sand-blast')return view.hitEffects({x,y:course.height(x,z),z},o.aim??aim,'sand',o.speed??30,false);
   if(kind==='divot')return view.hitEffects({x,y:course.height(x,z),z},o.aim??aim,course.surface(x,z),o.speed??30,false,'iron7');
   if(kind==='turf-land')return view.contactMoment({t:0,what:course.surface(x,z),speed:o.speed??15,x,y:course.height(x,z)+.02135,z});
   // Part 2b: a ball landing (as 'turf-land') that also leaves its pitch mark
   // where the rules give one (the green, 9 m/s or more, clear of the cup).
   if(kind==='pitch-mark'){const c={t:0,what:course.surface(x,z),speed:o.speed??20,x,y:course.height(x,z)+.02135,z},got=view.contactMoment(c);addMark(pitchOf(c,{hole:marksHole(),shot:`lab|${++labMarkN}`,pin:course.pin}));return got;}
   if(kind==='cup-drop'){const p=course.pin;return view.shakeStick?.({t:0,what:'cup',speed:o.speed??1.5,x:p.x,y:course.height(p.x,p.z),z:p.z},{pinIn:true,from:o.from??at})??null;}
   const what=kind==='sand-land'?'sand':kind==='splash'||kind==='plop'?'water':null;
   if(!what)return null;
   const speed=kind==='plop'?Math.min(o.speed??2,3.9):o.speed??15;
   return view.contactMoment({t:0,what,speed,x,y:course.height(x,z)+.02135,z});
  },
  // How many moments are playing, and the pool they come from.
  moments:()=>({alive:view.effects?.alive?.()??0,pool:view.effects?.pool?.()??null}),
  // THE MARKS (part 2b). `layMarks(n)`: n marks through the ledger, half
  // scars and half pitch marks, in a seeded scatter -- pitch marks on the
  // green round the pin, scars on the fairway from the tee toward it; the
  // number laid. `marks()`: the counts drawn now and the hole.
  layMarks:(n=12)=>{
   if(appMode!=='play'||rangeMode||!course)return 0;
   // Seeded by the course and the call, never the round's random uid, so a
   // measurement (frame-ab --marks) lays the same marks on every load.
   const r=seededRandom(`layMarks|${settings.biome}|${settings.seed}|${round.hole}|${++labMarkN}`),pin=course.pin,tee=round.position??course.tee,hole=marksHole();let laid=0;
   for(let i=0;i<n;i++){const pitch=i%2===0;
    for(let tries=0;tries<40;tries++){
     let x,z,a=r()*Math.PI*2;
     if(pitch){const d=1+r()*9;x=pin.x+Math.sin(a)*d;z=pin.z+Math.cos(a)*d;if(course.surface(x,z)!=='green')continue;}
     else{const u=r(),s=(r()*2-1)*12;x=tee.x+(pin.x-tee.x)*u+s;z=tee.z+(pin.z-tee.z)*u;if(!['fairway','tee','semi','fringe'].includes(course.surface(x,z)))continue;a=Math.atan2(pin.x-x,pin.z-z);}
     const shot=`lab|${labMarkN}|${i}`,m=pitch?pitchOf({what:'green',speed:20,x,z},{hole,shot,pin}):scarOf({kind:'divot'},{hole,shot,at:{x,z},aim:a*180/Math.PI});
     if(m&&shotMarks.add(m)){laid++;break;}
    }
   }
   drawMarks();return laid;
  },
  marks:()=>({...(view.marksDrawn?.()??{scars:0,pitch:0}),hole:round.hole}),
  // Where they are (the hole's frame), for a capture to look at one.
  markList:()=>shotMarks.list().map(({kind,x,z,rot,w,len})=>({kind,x,z,rot,w,len})),
  stimp:value=>labStimp(value),
  // `green` already means "build the bench and report its slope", so the
  // distance setter gets its own name rather than overloading one that answers a
  // different question.
  greenAt:yards=>{
   if(!rangeMode)throw Error('Open the driving range first — lab.open().');
   if(!(yards>=GREEN_RANGE[0]&&yards<=GREEN_RANGE[1]))
    throw Error(`The green goes from ${GREEN_RANGE[0]} to ${GREEN_RANGE[1]} yards.`);
   setRangeGreen(yards);
   // Reports where the green ACTUALLY ended up, not what was asked for.
   return {yards:rangeGreenYards(settings)};
  },
  last:()=>labState&&{...labState,result:labState.result},
  close:()=>returnToMenu(),
  // Rebuild the bench. difficulty 0 is dead flat; anything above it is a smooth
  // tilt, so this is how break gets tested. Reports the slope it actually made
  // rather than the number that was asked for.
  green:(options={})=>enterRange(options).then(()=>window.lab.slope()),
  slope:()=>({...greenSlope(course,course.pin),stimp:settings.turf.stimp,
   difficulty:settings.greenDifficulty,seed:settings.seed}),
  // Fires without animating, against the green that is loaded. Used to measure a
  // distribution instead of watching one shot and guessing. Nothing here touches
  // the round: it is the pure simulator on the live course.
  batch:(spec={})=>{
   const {feet=10,past=1.4,offsets=[0],bearings=[0],pasts=null}=spec;
   const out=[];
   for(const bearing of bearings)for(const offset of offsets)for(const p of (pasts||[past])){
    const plan=shotPlan({feet,past:p,offset,bearing});
    const origin={x:course.pin.x+plan.back.x,z:course.pin.z+plan.back.z};
    const open={...course,pin:{x:9e9,z:9e9}};
    const speed=solveLaunch(v=>rollPreview(open,origin,plan.aimDegrees,v,{turf:settings.turf,seconds:30}).distance,plan.target);
    const shot={origin,aim:plan.aimDegrees,hla:0,vla:0,spin:0,spinAxis:0,speed};
    const r=simulateShot(shot,course,{turf:settings.turf,wind:[0,0,0]});
    out.push({bearing,offset,past:p,launch:+speed.toFixed(3),
     ...outcome(r,course.pin,(x,z)=>course.height(x,z),BALL_R)});
   }
   return out;
  },
  // Drop a ball onto the green from the air. Starts back along its own flight so
  // that it lands where asked rather than wherever the trajectory happened to put
  // it, which is two runs of the simulator and worth it for a repeatable mark.
  drop:(options={})=>{
   if(!rangeMode)throw Error('Open the driving range first.');
   if(flight)throw Error('A shot is still in the air.');
   const plan=dropPlan(options);
   const rad=plan.bearing*Math.PI/180;
   const aimed={x:course.pin.x+Math.sin(rad)*plan.landing,z:course.pin.z+Math.cos(rad)*plan.landing};
   const trial=simulateShot({...plan.shot,origin:{x:course.pin.x,z:course.pin.z}},{...course,pin:{x:9e9,z:9e9}},{turf:settings.turf,wind:[0,0,0]});
   const origin={x:aimed.x-Math.sin(rad)*(trial.carry||0),z:aimed.z-Math.cos(rad)*(trial.carry||0)};
   if(round.holeComplete||round.finished){round.beginHole();round.teePlaced=true;}
   round.positions[round.active]={...origin};round.teePlaced=true;
   aim=plan.bearing;
   view.setBall(origin);updateAim();view.setCamera(origin,aim,true);updateHUD();
   labState={feet:options.feet??0,past:0,offset:0,speed:plan.speed,
    label:`drop ${plan.height} m · ${plan.descent}° · ${plan.speed} m/s · ${plan.spin} rpm`,result:null};
   syncLabTool();
   if(!takeShot(plan.shot))throw Error('The drop was refused.');
   return {...plan.shot,origin};
  },
  // Many drops, no animation: the sweep that says how a green holds a shot.
  drops:(spec={})=>{
   const {heights=[12],descents=[45],speeds=[25],spins=[6000]}=spec;
   const out=[];
   for(const height of heights)for(const descent of descents)for(const speed of speeds)for(const spin of spins){
    const plan=dropPlan({height,descent,speed,spin});
    const r=simulateShot({...plan.shot,origin:{x:course.pin.x,z:course.pin.z}},{...course,pin:{x:9e9,z:9e9}},{turf:settings.turf,wind:[0,0,0]});
    out.push({height,descent,speed,spin,stimp:settings.turf.stimp,
     ...dropOutcome(r,(x,z)=>course.height(x,z),BALL_R)});
   }
   return out;
  },
  // A group of shots with jitter, drawn on the green as where each came to rest.
  // Points rather than a hundred animated balls: what a dispersion test is for is
  // the pattern, and the pattern is the resting places.
  scatter:(spec={})=>{
   const {shots=40,feet=10,past=1.4,offset=0,bearing=0,speedJitter=3,aimJitter=1,seed='JITTER',show=true}=spec;
   const noise=jitterStream(seed),results=[],places=[];
   const plan=shotPlan({feet,past,offset,bearing});
   const origin={x:course.pin.x+plan.back.x,z:course.pin.z+plan.back.z};
   const open={...course,pin:{x:9e9,z:9e9}};
   const base=solveLaunch(v=>rollPreview(open,origin,plan.aimDegrees,v,{turf:settings.turf,seconds:30}).distance,plan.target);
   for(let i=0;i<shots;i++){
    const speed=base*(1+noise()*speedJitter/100),aimed=plan.aimDegrees+noise()*aimJitter;
    const r=simulateShot({origin,aim:aimed,hla:0,vla:0,spin:0,spinAxis:0,speed},course,{turf:settings.turf,wind:[0,0,0]});
    results.push(r);
    if(!r.holed)places.push({x:r.end.x,z:r.end.z});
   }
   view.setScatter(show?places:null);
   return {...groupStats(results,course.pin),speedJitter,aimJitter,seed,
    lipped:results.filter(r=>r.lipped).length};
  },
  clearScatter:()=>view.setScatter(null),
  // How close free flight will let you get to the turf, in metres. The ball is
  // 43 mm across and the cup 108, so watching either properly means getting down
  // among them rather than standing over them.
  eyeHeight:(metres=.04)=>{
   if(!(metres>=.01&&metres<=3))throw Error('Pick a height between 0.01 and 3 m.');
   view.config.freeFloor=metres;return {freeFloor:metres};
  },
  // How hard the rim turns a ball, swept across lines and speeds. The exit angle
  // is measured from the path after the ball leaves the opening, not predicted.
  lipSweep:(spec={})=>{
   const {feet=10,pasts=[4,6,8,10,14,20],offsets=[0.5,1,1.5,2]}=spec;
   const rows=[];
   for(const past of pasts)for(const offset of offsets){
    const plan=shotPlan({feet,past,offset});
    const origin={x:course.pin.x+plan.back.x,z:course.pin.z+plan.back.z};
    const open={...course,pin:{x:9e9,z:9e9}};
    const speed=solveLaunch(v=>rollPreview(open,origin,plan.aimDegrees,v,{turf:settings.turf,seconds:30}).distance,plan.target);
    const r=simulateShot({origin,aim:plan.aimDegrees,hla:0,vla:0,spin:0,spinAxis:0,speed},course,{turf:settings.turf,wind:[0,0,0]});
    if(r.holed){rows.push({past,offset,holed:true});continue;}
    // Everything AFTER the closest approach. Filtering on distance alone picks up
    // the whole run in as well, and then the "exit" angle measured is just the
    // aim -- which is how a sweep of this reported six degrees where the real
    // answer was sixty-eight.
    let near=0,closest=Infinity;
    r.points.forEach((q,i)=>{const dd=Math.hypot(q.x-course.pin.x,q.z-course.pin.z);if(dd<closest){closest=dd;near=i;}});
    const after=r.points.slice(near).filter(q=>Math.hypot(q.x-course.pin.x,q.z-course.pin.z)>.06);
    const a=after[0],b=after[after.length-1];
    const out=after.length>2?Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI:plan.aimDegrees;
    rows.push({past,offset,holed:false,exitDegrees:+(out-plan.aimDegrees).toFixed(1),
     ...outcome(r,course.pin,(x,z)=>course.height(x,z),BALL_R)});
   }
   return rows;
  },
  // Slow the playback down to watch the ball meet the cup. 1 is real time.
  slowmo:(factor=1)=>{
   if(!(factor>0)||factor>4)throw Error('Pick a factor between just above 0 and 4.');
   timeScale=factor;return {timeScale};
  },
  // The capture envelope of the loaded green, swept the same way: for each
  // offset, the firmest putt that still drops.
  envelope:(options={})=>labEnvelope(
   ({offset,past})=>window.lab.batch({feet:options.feet??10,offsets:[offset],pasts:[past],bearings:[options.bearing??0]})[0].holed,
   {offsets:options.offsets,decel:rollDeceleration('green',settings.turf)}),
  // Enough internal state to check what is on screen against what should be.
  state:()=>({inFlight:!!flight,canSwing:canSwing(),pinAt:course?.pin?{x:course.pin.x,z:course.pin.z}:null,ballAt:round?.position?{x:round.position.x,z:round.position.z}:null,
   // The hole's par in this round and, with the par 3 tees on, the place it is played from
   // (short-tees.js), and whether their markers are drawn (smoke's short-tees-round).
   par:course&&!rangeMode?holePar(course):null,shortTee:course&&shortOn(course,round)?{x:course.shortTee.x,z:course.shortTee.z}:null,shortMarks:!!view?.shortTeeMarks,
   // Whose turn, and whether a computer golfer's (the fairway-tour goal).
   turn:round?{hole:round.hole,active:round.active,computer:isComputer(round.player),strokes:[...(round.strokes||[])],cards:round.cards.map(c=>c.slice()),holeComplete:round.holeComplete,cpuWatch,flownAhead:[...cpuFlownAhead]}:null,
   // THE SWING IN PROGRESS, on the input clock (`event.timeStamp`): when it
   // started and how long the marker takes per bar length, so the smoke test can
   // time a tap the way a player does -- on the clock, not on a frame, which on a
   // software renderer lasts most of a second. null between swings.
   swing:swing?{kind:swing.kind,start:swing.start,pull:swing.st?+pullShare(swing.st,swing.lastY).toFixed(3):null,pad:!!swing.pad}:null,
   // What the thumb did on the last stroke (main.js `strikeStroke`), to tune by.
   lastStroke,
   // Whether the ball is down. Read the moment a putt stops, it says holed or
   // not without waiting to see whether a scorecard turns up.
   holeComplete:!!round.holeComplete,
   // The challenge being played (challenge-play.js), read-only, so the smoke
   // test can follow one without reading the bar's words.
   goal:round.goal?{goal:round.goal,...goalStatus(round.goal,round)}:null,
   challenge:challenge?{id:challenge.id,week:challenge.week?.key||null,done:!!challenge.done,hole:challenge.hole,range:rangeMode,putting:round.putting?.mode,turn:turn(challenge.play),balls:challenge.play.results.map(r=>r.length)}:null,
   // The range (16 October 2026): the green being played to, where the next
   // ball is played from, which targets the centre green is standing in for,
   // and what the last ball finished on -- so a journey can tell a green that
   // plays as a green from one that is only painted.
   range:rangeMode&&course?.greens?{active:course.active,station:rangeStation.mode,shots:rangeShots.length,
    hidden:course.greens.filter(g=>g.hidden).map(g=>g.id),ball:course.surface(round.position.x,round.position.z),
    last:(s=>s?{from:s.from,green:s.green,toPin:+s.toPin.toFixed(2),holed:s.holed,on:course.surface(s.end.x,s.end.z)}:null)(rangeShots.at(-1))}:null,
   // How far the tracer's end sits from the ball, a number worth being able to
   // read rather than squint at. It stops a ball's radius short of the ball,
   // in flight and once it has stopped (TRACER_LAG is 0 since 16 November 2026).
   // Line2 packs each segment as start and end triples into one interleaved
   // buffer of stride 6, so the end point's height is index*6+4. Reading it with
   // getZ returns the z of the segment instead, which is how this first reported
   // a tracer 90 m underground.
   tracer:(()=>{const g=view.trail?.geometry?.attributes?.instanceStart;
    if(!g?.data||!view.trail.visible)return null;
    const endY=g.data.array[(g.count-1)*6+4];
    return {ballY:+view.ball.position.y.toFixed(4),trailY:+endY.toFixed(4),
     gap:+Math.abs(view.ball.position.y-endY).toFixed(4)};})(),
   // WHOSE TRACERS ARE ON THE FIELD. Each visible shot line as the colour it is
   // actually drawn in, which is the only way to check from outside that a
   // golfer's line, their chip and their scorecard dot agree -- the colour lives
   // on a material, not in the DOM.
   shotLines:(view.shotLines||[]).filter(l=>l.visible).map(l=>'#'+l.material.color.getHexString()),
   // The team's balls during a scramble choice, same reason: they are meshes in
   // a scene, so there is nothing in the DOM to check them against.
   picks:(view.pickBalls||[]).filter(b=>b.group.visible).map(b=>'#'+b.ball.material.color.getHexString()),
   // How many tracers the hole is holding. Not visible mid-hole -- they are drawn
   // at the end of it -- so a shot quietly vanishing from the summary is
   // otherwise only noticeable once the hole is over.
   trails:holeTrails.length,
   // WIND, as the SHADER has it -- the HUD arrow and the grass disagreed for a
   // long time, and this is how that is checked rather than eyeballed.
   wind:view.windVec?{direction:(view.windNow?.()??view.world?.settings)?.windDirection,
    speed:(view.windNow?.()??view.world?.settings)?.wind,
    vec:[+view.windVec.value.x.toFixed(3),+view.windVec.value.y.toFixed(3)],
    breeze:+(view.breeze?.value??-1).toFixed(3)}:null,
   // The ball's contact darkening. `castShadow` on the ball draws nothing at any
   // tier -- the ball is a fraction of one shadow-map texel -- so this is the
   // only thing putting it on the turf.
   ballShadow:view.ballShadow?{visible:view.ballShadow.visible,
    widthCm:+(view.ballShadow.scale.x*200).toFixed(1),
    opacity:+view.ballShadow.material.opacity.toFixed(3),
    liftCm:+((view.ball.position.y-view.ballShadow.position.y)*100).toFixed(1),
    // How far the mark sits from directly under the ball, and how far a low sun
    // has stretched it. Round and centred means the sun is down.
    offsetCm:view.ballShadowAt?+(Math.hypot(view.ballShadow.position.x-view.ballShadowAt.x,
     view.ballShadow.position.z-view.ballShadowAt.z)*100).toFixed(1):null,
    stretch:+(view.ballShadow.scale.x/view.ballShadow.scale.y).toFixed(2),
    sunElevationDeg:view.sunDir?+(Math.asin(Math.max(-1,Math.min(1,view.sunDir.y)))*180/Math.PI).toFixed(1):null}:null,
   // WATER, as the scene has it. There is no planar mirror any more and so no
   // reflector to be drawing or not drawing; what is left to check is that every
   // body got a probe of its own and that every body is actually on screen.
   water:view.waterBodies?.length?{
    bodies:view.waterBodies.length,
    // The ripple clock. If this is not advancing the water is a sheet of glass
    // whatever the material says.
    clock:+(view.waterTime?.value??-1).toFixed(2),
    speed:view.waterSpeed,
    chop:view.waterChop?.value,swell:view.waterSwell?.value,
    // Whether the bodies are reflecting the course or only the sky.
    reflectsCourse:view.waterReflectsCourse!==false,
    probes:view.waterEnvironments?.length??0,
    withEnvMap:view.waterBodies.filter(b=>!!b.mesh.material.envMap).length,
    // How many DISTINCT maps are in play: one for every body up to the probe
    // cap. One shared by all of them was the bug that made every pond reflect
    // the same patch of trees.
    distinctEnvMaps:new Set(view.waterBodies.map(b=>b.mesh.material.envMap).filter(Boolean)).size,
    // NOW ALWAYS ZERO. A hidden body used to mean the planar reflector was
    // standing in for it; with no reflector, a hidden body is a pond that has
    // gone missing, and the water-coloured ground shows through where it was.
    hiddenBodies:view.waterBodies.filter(b=>!b.mesh.visible).length,
    // Streams flow along their channel and still water does not flow at all, so
    // this should be nonzero only for bodies that are streams.
    flowing:view.waterBodies.filter(b=>!!b.stream).length}:null,
   // The ground cue switches as the SHADER has them, not as the panel believes.
   // They are uniforms on a material that is rebuilt with every course, so the
   // question worth asking is whether they survived the rebuild.
   cues:(()=>{const u=view.terrain?.material?.userData?.cues;return u?
    {relief:u.cueRelief.value,slopeTint:u.cueSlope.value,contours:u.cueContours.value}:null;})(),
   // Compiled shader programs. Several comments in the renderer reason about
   // when a variant is built and what a toggle costs; this is how that is
   // checked rather than assumed.
   programs:view.renderer?.info?.programs?.length??null,
   // The rig as the camera is ACTUALLY set up, not as the panel describes it.
   // The bay's field of view is computed rather than stored, so the only honest
   // place to read it is the camera itself.
   // The EFFECTIVE rig, framing included: on the green the camera backs off until
   // the ball is on screen, so reporting the unframed rig would contradict the
   // camera it claims to describe.
   camera:{mode:view.config.mode,sim:!!view.config.sim,
    fov:+view.camera.fov.toFixed(2),
    eye:+view.camera.position.y.toFixed(2),
    onGreen:course?.surface?.(round.position.x,round.position.z)==='green',
    ...(course?.surface?.(round.position.x,round.position.z)==='green'
     ?framedForBall(cameraRig(view.config)):cameraRig(view.config))},
   reading:{grid:!!view.config.greenGrid,flow:!!view.config.greenFlow,heat:!!view.config.greenHeat,
    built:!!view.greenGrid,visible:view.greenGrid?view.greenGrid.visible:null}}),
  // WHAT SHADOW-CASTING FLOODLIGHTS WOULD COST. Every shadow-casting light is an
  // extra depth render of the whole scene, every frame -- the one number that
  // decides whether "shadows from the poles" is a setting or a fantasy. Switches
  // them on for the nearest `count` lamps so the frame time can be measured
  // against the same scene with none.
  //
  // Called with NO ARGUMENT it reports rather than sets. A measurement tool
  // whose idle call silently switches the thing off is a trap.
  floodShadows:(count)=>{
   const lamps=view.floodLamps||[];
   if(count===undefined)return {casting:lamps.filter(l=>l.castShadow).length,lamps:lamps.length,
    live:view.floodlit?lamps.filter(l=>l.castShadow).length:0};
   lamps.forEach((l,i)=>{
    const want=i<count;
    if(l.castShadow===want)return;
    l.castShadow=want;
    l.shadow.mapSize.set(1024,1024);
    // Three only allocates the map when the light first casts; disposing on the
    // way back down keeps a sweep from leaking a map per lamp.
    if(!want)l.shadow.map?.dispose?.();
    l.shadow.needsUpdate=true;
   });
   return {casting:lamps.filter(l=>l.castShadow).length,lamps:lamps.length};
  },
  // The ball's contact shadow: radius in CENTIMETRES where it is touching, and
  // how dark it is there. Both are a look, so both are judged against the turf.
  ballShadow:(widthCm,ink)=>{
   if(!view.ballShadow)return null;
   if(widthCm!==undefined)view.ballShadowRadius=Math.max(.005,widthCm/200);
   if(ink!==undefined)view.ballShadowInk=Math.min(1,Math.max(0,ink));
   const at=view.ballShadowAt;
   if(at)view.placeBallShadow(at.x,at.z,at.groundY,at.ballY);
   return {widthCm:+(view.ballShadowRadius*200).toFixed(1),ink:view.ballShadowInk};
  },
  // Wave height, live. Ripple strength is a look, and a look is judged
  // against the course rather than guessed at from a shader.
  waterRipple:(chop,swell,speed)=>{
   if(!view.waterChop)return null;
   if(chop!==undefined)view.waterChop.value=chop;
   if(swell!==undefined)view.waterSwell.value=swell;
   // Speed scales the ripple clock rather than any rate in the shader, so it
   // moves the chop and the swell together and takes effect on the next frame.
   if(speed!==undefined)view.waterSpeed=Math.max(0,speed);
   return {chop:view.waterChop.value,swell:view.waterSwell.value,speed:view.waterSpeed};
  },
  // Green definition, from the console, driving the same two graphics settings
  // the panel does -- so what is tried here is what gets saved.
  //   lab.greenRead()            what is set now
  //   lab.greenRead('off')       how greens looked before this existed
  //   lab.greenRead('recommended') / lab.greenRead('strong')   the two compared
  //   lab.greenRead(85)          a definition percentage
  //   lab.greenRead({greenDefinition:85,greenBands:40})
  greenRead:(v)=>{
   const base={greenDefinition:0,greenBands:100};
   const P={off:base,
    recommended:{...base,greenDefinition:50,greenBands:40},
    strong:{...base,greenDefinition:70,greenBands:60}};
   if(v!==undefined){
    const next=typeof v==='number'?{greenDefinition:v}
     :typeof v==='string'?(P[v]||P.strong):v;
    graphics=saveGraphics({...graphics,...next});
    view.setGroundCues(graphics);
    // Same convention as the panel: the readout is <id>Value.
    for(const [id,v] of [['gfxGreenDef',graphics.greenDefinition],['gfxGreenBands',graphics.greenBands]]){
     if($(id))$(id).value=v;
     if($(id+'Value'))$(id+'Value').textContent=v+'%';
    }
   }
   // REPORT WHAT THE MATERIAL HOLDS, not what this function just computed.
   // Reporting the computed value is how a dead slider looks alive: the numbers
   // come back correct while the uniform the GPU reads never moved.
   const live=view.terrain?.material?.userData?.cues;
   return {greenDefinition:graphics.greenDefinition,greenBands:graphics.greenBands,
    wanted:greenCues(graphics),
    onTheGpu:live?Object.fromEntries(['greenLift','greenBend','greenBandSoft','cueRelief','cueSheen']
     .map(k=>[k,live[k]?.value])):'no ground material'};
  },
  // WHAT IS BUILT, as opposed to what was drawn. `renderer.info` and the profile
  // probe count the triangles a frame DREW; this lists what there is to draw,
  // by the group each mesh sits in (named groups by name, loose meshes by kind),
  // with the heaviest meshes on their own. It is how culling is judged: a group
  // whose triangles are all drawn from every camera is one nothing culls.
  // The view cull's margins, live: {near (m), margin (deg), shadows (bool), shadowCap (m),
  // shadowMaps (bool: each shadow map only its own trees), thinShadowsFrom (map index, 99 = never, null = the tier's)}.
  cullTune:(next)=>view.cull?.tune(next)??null,
  // The floodlights, switched the way the clock panel's box does it (without
  // saving the choice). No argument reports.
  floodlights:(on)=>{if(on!==undefined){view.daylight.floodlights=!!on;view.setFloodlights(!!on);}return !!view.floodlit;},
  // A fingerprint of the ground this course was built on, and how it was
  // built. The same seed must give the same number whether the grid's heights
  // came from the workers or from here (gen-pool.js); this is how a browser
  // proves it, where the Node test cannot reach.
  ground:()=>{const g=world?.groundGrid;if(!g)return null;let h=2166136261>>>0;
   for(const a of [g.values,g.positions,g.indices]){const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,16777619)>>>0;}}
   return {hash:h.toString(16),vertices:g.positions.length/3,triangles:g.indices.length/3,workers:lastGridWorkers,waitedMs:lastGridWait,generationMs:lastGenerationMs,atlasFromWorkers:!!world?.ownerAtlas};},
  // Where the shadow cascades split: {splits: [metres, ...]}, or {} for the tier's own. See GolfView.cascadeSplitter.
  cascades:(o={})=>view.setCascadeSplits(o.splits??null),
  scene:()=>{
   // A mesh the view cull manages holds only what is in view at the moment;
   // its built total is kept on it, and `drawn` is the part currently held.
   const groups={},meshes=[];
   view.group?.traverse(o=>{
    if(!o.isMesh)return;
    let top=o;while(top.parent&&top.parent!==view.group)top=top.parent;
    const g=o.geometry,per=(g.index?g.index.count:g.attributes.position?.count??0)/3,n=o.isInstancedMesh?(o.userData.cullTotal??o.count):1,held=o.isInstancedMesh?(o.visible?o.count:0):1;
    const key=top.name||(o.isInstancedMesh?'instanced':'mesh');
    const e=groups[key]??={meshes:0,instances:0,triangles:0,held:0,alwaysDrawn:0};
    e.meshes++;e.instances+=n;e.triangles+=per*n;e.held+=held;if(!o.frustumCulled&&o.userData.cullTotal===undefined)e.alwaysDrawn++;
    const r=o.isInstancedMesh?(o.boundingSphere?.radius??null):(g.boundingSphere?.radius??null);
    meshes.push({group:key,name:o.userData.model?`${o.userData.model} ${o.userData.role}`:(o.name||o.material?.type||''),perInstance:Math.round(per),instances:n,held,triangles:per*n,radius:r==null?null:Math.round(r),shadow:!!o.castShadow});
   });
   meshes.sort((a,b)=>b.triangles-a.triangles);
   // `drawn`: by what is held in view now (instances held x triangles each), the
   // heaviest in this frame rather than on the whole course.
   const drawn=[...meshes].sort((a,b)=>b.held*b.perInstance-a.held*a.perInstance).slice(0,20);
   return {groups,heaviest:meshes.slice(0,12),drawn,count:meshes.length,cull:view.cull?.stats()??null,ready:view.readyTimes??null};
  },
  reading:(on=true)=>{view.config.greenGrid=on;view.config.greenFlow=on;view.config.greenHeat=on;view.setGreenReading();updateHUD();return window.lab.state().reading;},
 };$('menuEndless').onclick=()=>{if(flight){toast('Finish the current shot first.');return;}openEndlessPanel();};$('menuChallenges').onclick=()=>{if(flight){toast('Finish the current shot first.');return;}challengeSetup=true;openPanel('round');};$('menuWeekly').onclick=()=>{if(flight){toast('Finish the current shot first.');return;}openPlayOn('weekly',1);};$('resetPopups').onclick=()=>{popups.reset();toast('Tool windows moved back to where they start.');};
 $('club').onchange=()=>{followClub();updateAim();updateHUD();sendPlayer();};
 holdToRepeat($('padLeft'),n=>nudgeAim(-1,n));holdToRepeat($('padRight'),n=>nudgeAim(1,n));
 holdToRepeat($('padFar'),n=>nudgeReach(1,n));holdToRepeat($('padNear'),n=>nudgeReach(-1,n));
 $('padPin').onclick=()=>{if(canNudgeAim())setAimPoint(course.pin);};
 $('mapExpand').onclick=()=>setAimView(!aimViewOpen);$('aimViewDone').onclick=()=>setAimView(false);
 $('exitExplorer').onclick=()=>cameraMode('player');$('exploreHole').onchange=()=>{const hole=Number($('exploreHole').value);stopTour();view.flyToHole(hole);updateExplorer();};
 // NO FULLSCREEN BUTTON WHERE FULLSCREEN CANNOT HAPPEN. An iPhone's Safari has no
 // element fullscreen at all -- `requestFullscreen` does not exist there -- so
 // the button did nothing, silently. Added to the home screen the game already
 // opens without Safari's bars, which is the fullscreen an iPhone offers.
 $('app').classList.toggle('no-fullscreen',!document.fullscreenEnabled);
 // THE WHOLE COURSE, ON THE CLIPBOARD, with no trip through the library. The
 // button used to copy the SEED, which is not enough to rebuild a course --
 // every setting that shapes it would be missing, so pasting it somewhere grew
 // different ground. This is the same code the library's "Get code" produces,
 // and it carries the name.
 //
 // It refuses for the same reasons a save refuses, in the same sentence: an
 // endless run is one hole at a time and `holes: 1` is not a value a course can
 // hold, so a code for it would be refused by the importer rather than here.
 // THE SHOT PANEL FOLDS TO ONE LINE -- carry and total -- with the chevron in
 // its header, and opens again the same way. Remembered per device. Never
 // chosen, it starts OPEN everywhere. It used to start folded on a phone, where
 // the grid would have covered the course; a phone's three tiles across the top
 // (13 October 2026) are meant to be seen. v2 since the numbers left the shot
 // controls (10 October 2026): v1 remembered the old fold, which was folded by
 // default and decided something else.
 {
  const toggle=$('shotToggle'),KEY='fairway-shot-open-v2';
  const setOpen=(open,keep=true)=>{
   $('world').classList.toggle('shot-open',open);
   toggle.setAttribute('aria-expanded',String(open));
   toggle.setAttribute('aria-label',open?'Fold the shot numbers':'Open the shot numbers');
   if(keep)try{localStorage.setItem(KEY,open?'1':'0');}catch{}
  };
  let saved=null;try{saved=localStorage.getItem(KEY);}catch{}
  setOpen(saved==null||saved==='1',false);
  toggle.onclick=()=>setOpen(!$('world').classList.contains('shot-open'));
 }
 // THE SCORE CHIPS open the scorecard, or on a practice ground pick who hits.
 $('scoreChips').onclick=e=>{
  const chip=e.target.closest('.score-chip');if(!chip)return;
  pickGolfer(Number(chip.dataset.player));
 };
 $('rhCards').onclick=e=>{const card=e.target.closest('.rh-card');if(card)pickGolfer(Number(card.dataset.player));};
 // The round screen's Esc key, for a mouse; the pause list's own buttons close
 // it once they have done their job -- all but the clock and the tee picker,
 // which are worked in place.
 $('rhKeys').onclick=e=>{if(e.target.closest('[data-hud=pause]'))setPause(true);if(e.target.closest('[data-hud=range]'))toggleRangeBox();};
 // The tool column: each button presses its own key, so it does exactly what
 // the key does in every state the key already handles.
 // The studio's tool column is made later (ui-studio.js studioHud), so it is
 // heard from #world.
 $('world').addEventListener('click',e=>{const t=e.target.closest?.('#studioTools [data-tool]')?.dataset.tool;if(t==='map')setAimView(!aimViewOpen);else if(t==='full')toggleFullscreen();else if(t==='menu')toggleStudioPause();});
 // THE 1.0 DROP-DOWN on every select a player sees (round 14, ui-dropdown.js):
 // the sheets, the tool windows, the pause list. Not the seats' and the
 // lobby's own pickers (arrows over a see-through select), nor the club (its
 // box is the field: the bag, below).
 dropdownEverywhere([$('drawer'),$('app')],{skip:'.lb-sel>select,.seat-val>select,#club'});
 // A seat's picker arrows (round 14): step its select and say so, as a change.
 document.addEventListener('click',e=>{const a=e.target.closest?.('.seat-arrow');if(!a)return;const sel=a.closest('.seat-pick')?.querySelector('select');if(!sel||!sel.options.length)return;e.preventDefault();sel.selectedIndex=(sel.selectedIndex+Number(a.dataset.step)+sel.options.length)%sel.options.length;sel.dispatchEvent(new Event('change',{bubbles:true}));});
 document.addEventListener('change',e=>{const sel=e.target.closest?.('.seat-val>select');const b=sel?.parentElement.querySelector('b');if(b)b.textContent=(sel.selectedOptions[0]?.textContent||'').toUpperCase();});
 $('rhTools').onclick=e=>{const b=e.target.closest('[data-tool]');if(!b)return;const t=b.dataset.tool;
  const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,key:code==='Tab'?'Tab':code.slice(3).toLowerCase(),bubbles:true}));
  if(t==='cam')key('KeyC');else if(t==='fly')key('KeyV');else if(t==='green')key('KeyG');else if(t==='shots')key('Tab');
  else if(t==='range')toggleRangeBox();else if(t==='full')toggleFullscreen();else if(t==='menu')setPause(true);else if(t==='tools')openToolsBox();};
 // THE PAUSE LIST'S TOOLS & SETTINGS ROW: the one window in a round, on the tab
 // last used (TOOLS the first time); the settings screen elsewhere.
 $('pauseSettings').onclick=()=>{setPause(false);closeMenuDrop();if(appMode==='play'&&popups)openSettingsWindow();else openPanel('camera');};
 if($('smSkip'))$('smSkip').onclick=()=>$('skipFlight').click();
 // THE FOOT, COMPACTED (the owner, 28 October 2026: "the lie should be part
 // of the club selection box ... combine the swing options into the meter").
 // Until then Skip floated at the bottom centre (round 14), the lie was a strip
 // of its own above the club and curve, height and spin a row of their own.
 // Now the lie is the club box's top band, and the meter's row holds the
 // stroke's tempo (drawStrokeReport; carry, total and apex until 16 November
 // 2026) beside the spin ball and Swing at rest, or beside Skip in flight --
 // the title row above the bar is the launch strip's then. round-hud.css /
 // round-phone.css place them.
 document.querySelector('.club-control')?.append($('lieReadout'));
 if($('smResult'))$('smResult').append($('shapeControl'),$('shotButton'),$('smSkip'));
 // A PHONE'S BAR (the owner, 28 October 2026): Menu, Map, Views and Fly as
 // one box, in place of the MENU chip. Map shows and hides the map (a big
 // screen has no bar and always shows it). Views and Fly press G and V for
 // you, as the tool column does on a big screen, so they keep every rule the
 // keys keep (not in flight, not on a tour); a phone had no way to change
 // the camera at all.
 if($('rhBar'))$('rhBar').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,key:code.slice(3).toLowerCase(),bubbles:true}));
  if(b.id==='rhMenu')setPause(true);
  else if(b.id==='rhMap'){const open=$('world').classList.toggle('map-open');b.setAttribute('aria-pressed',String(open));}
  else if(b.id==='rhViews')key('KeyG');
  else if(b.id==='rhFly')key('KeyV');};
 // The club box opens the bag, upwards, as the 1.0 drop-down (round 14).
 dropdown($('club'),{field:document.querySelector('.club-control .club-select'),up:true,head:'Your bag · Q E or click'});
 // The whole club box opens it (its code, name, carry and keys), not only the name.
 document.querySelector('.club-control')?.addEventListener('click',e=>{if(!e.target.closest('.club-select,.dd-list'))$('club').__dd?.open();});
 // The pause list's cameras are the camera strip's own buttons, pressed for you.
 // The pause list's cameras (the old camera strip they once pressed is gone): each toggles back to the
 // player's view the way its key does; Flyover starts or stops the hole flyover.
 $('pauseCams').onclick=e=>{const c=e.target.closest('[data-cam]')?.dataset.cam,m=view.config.mode;if(!c)return;
  if(c==='player')cameraMode('player');else if(c==='full')toggleFullscreen();else if(c==='flyover'){if(tour)stopTour();else startTour();}
  else cameraMode(m===c?'player':c);};
 // THE FLYOVER'S WAY IN (16 December 2026): the pause list's row above has been
 // hidden at every size since the six-row list (21 October), so no player could
 // start it. The Tools tab of Tools & settings has it, on every screen; the
 // window closes so the hole is what is seen (opening it ends a Flyover).
 $('holeFlyover').onclick=()=>{popups?.close('settings');startTour();};
 $('pauseResume').onclick=()=>setPause(false);
 $('pauseRoom').onclick=async()=>{
  closeMenuDrop();
  if(!online)return;
  if(online.role==='host'){setPause(false);openPanel('online');return;}
  try{await navigator.clipboard.writeText(showRoomCode(online.code));toast('Room code copied. The host lets each friend in.');}catch{toast('Copy the code from here: your browser would not.');}
 };
 $('shotChoice').onclick=cycleShotChoice;
 document.querySelector('.topbar').addEventListener('click',e=>{
  if(!$('app').classList.contains('rh-paused'))return;
  const b=e.target.closest('button,a');
  if(!b||b.closest('.sim-time,.clock-pop,.tee-control,.rh-pause-choice'))return;
  setPause(false);
 });
 // THE MONITOR, from the play screen: arm it or put it down -- the switch in
 // the launch monitor window and the one on the shot controls' strip are the
 // same switch as the one in Connect monitor -- and reconnect it.
 for(const el of document.querySelectorAll('.mon-arm-input'))el.onchange=()=>{armSwitch=el.checked&&monitorConnected;if($('armMonitor'))$('armMonitor').checked=armSwitch;updateHUD();sendPlayer();};
 // The window's club is the shot controls' club, shown in a second picker:
 // one value (#club) that everything reads, and this one mirrors it.
 syncClubs();
 $('monClub').onchange=()=>{$('club').value=$('monClub').value;$('club').onchange();};
 $('monReconnect').onclick=()=>{
  const url=ws?.url||lastBridgeUrl;
  if(ws){const old=ws;ws=null;old.close();setConnection(false);}
  connectBridge(url);
 };
 // ADD TO HOME SCREEN, SAID ONCE. iOS never offers it -- the option is in the
 // Share sheet, where nobody looks -- and it is the only way an iPhone plays
 // full screen. So a hosted copy opened in a browser on an iPhone or iPad says
 // so on the menu, the first time only. Never from disk, where there is no
 // address to add, and never inside the installed app. An iPad reports itself
 // as a Mac and is told apart by its touch screen.
 {
  const KEY='fairway-home-hint-v1';
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const installed=navigator.standalone===true||!!globalThis.matchMedia?.('(display-mode: standalone)').matches;
  let seen=false;try{seen=localStorage.getItem(KEY)==='1';}catch{}
  if(ios&&!installed&&!seen&&/^https?:$/.test(location.protocol)){
   $('homeHint').hidden=false;
   try{localStorage.setItem(KEY,'1');}catch{}
  }
  $('homeHintClose').onclick=()=>{$('homeHint').hidden=true;};
 }
 $('seedButton').onclick=async()=>{
  const why=savableCourse().why;
  if(why){toast(why);return;}
  let code;
  try{code=exportCourse({name:playingCourseName(),settings,generator:generatorFor(settings)});}
  catch(e){toast(e.message);return;}
  if(await copyText(code))toast(`Course code for “${playingCourseName()}” copied.`);
  else toast('Could not reach the clipboard. Open Saved courses to copy the code by hand.');
 };
 $('scene').onclick=e=>{if(orbitDragged){orbitDragged=false;return;}if(dropState){const p=view.pick(e.clientX,e.clientY);if(p)previewDrop(p);return;}if(flight||panel||round.holeComplete||view.config.mode==='free')return;const point=view.pick(e.clientX,e.clientY);if(point)setAimPoint(point);};
 let dragging=false,lastMouse=null;
 // TURNING THE GREEN AND AIM POINT VIEWS (owner, 20 October 2026): a drag on the
 // course turns the camera round the point it looks at, the wheel moves it in
 // and out. A press that never travels ORBIT_SLOP pixels is still a click, and
 // aims; one that did is swallowed so letting go does not move the aim.
 const ORBIT_SLOP=5;let orbitFrom=null,orbitDragged=false;
 const orbitable=()=>appMode==='play'&&!flight&&!dropState&&!tour&&!summaryCamera&&view.canOrbit();
 $('scene').addEventListener('pointerdown',e=>{orbitDragged=false;orbitFrom=orbitable()&&e.button===0?{x:e.clientX,y:e.clientY,moved:false}:null;});
 $('scene').addEventListener('pointermove',e=>{if(!orbitFrom||!(e.buttons&1))return;
  if(!orbitFrom.moved&&Math.hypot(e.clientX-orbitFrom.x,e.clientY-orbitFrom.y)<ORBIT_SLOP)return;
  if(!orbitFrom.moved){orbitFrom.moved=true;try{$('scene').setPointerCapture(e.pointerId);}catch{}}
  view.orbitBy(e.clientX-orbitFrom.x,e.clientY-orbitFrom.y);orbitFrom.x=e.clientX;orbitFrom.y=e.clientY;});
 const orbitEnd=()=>{if(orbitFrom?.moved)orbitDragged=true;orbitFrom=null;};
 $('scene').addEventListener('pointerup',orbitEnd);$('scene').addEventListener('pointercancel',orbitEnd);
 $('scene').addEventListener('wheel',e=>{if(view.config.mode==='free'||!orbitable())return;e.preventDefault();view.orbitBy(0,0,e.deltaY>0?1.12:1/1.12);},{passive:false});
 $('scene').addEventListener('pointerdown',e=>{if(dropState||view.config.mode!=='free')return;dragging=true;lastMouse={x:e.clientX,y:e.clientY};$('scene').setPointerCapture(e.pointerId);});
 $('scene').addEventListener('pointermove',e=>{if(!dragging||view.config.mode!=='free')return;view.rotateFree(e.clientX-lastMouse.x,e.clientY-lastMouse.y);lastMouse={x:e.clientX,y:e.clientY};});
 $('scene').addEventListener('pointerup',()=>{dragging=false;});$('scene').addEventListener('pointercancel',()=>{dragging=false;});
 $('scene').addEventListener('wheel',e=>{if(view.config.mode!=='free')return;e.preventDefault();view.moveFree(.12,-Math.sign(e.deltaY)*2,0,0);},{passive:false});
 document.querySelectorAll('[data-fly]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();keys.add(b.dataset.fly);const axis={KeyW:[1,0,0],KeyS:[-1,0,0],KeyA:[0,-1,0],KeyD:[0,1,0],KeyR:[0,0,1],KeyF:[0,0,-1]}[b.dataset.fly];view.moveFree(.12,...axis);b.setPointerCapture(e.pointerId);};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.fly);});
 // A DRAG IS NOT A CLICK. The map has always been click-to-aim, and dragging it
 // would otherwise fire an aim at wherever the finger came up -- so a pointer
 // that moved more than a few pixels suppresses the click that follows it.
 //
 // TWO FINGERS ZOOM. A pinch used to reach only the first finger, which panned,
 // while the second did nothing -- on a phone the map could not be zoomed at
 // all. Every pointer on the map is tracked; with two down, the spread between
 // them zooms and the midpoint pans, so the ground under the fingers stays
 // under the fingers. Zoom about the OLD midpoint, then pan to the new one:
 // zooming about the new midpoint in the old frame and then panning as well
 // moves the map twice.
 const mapPointers=new Map();let mapMoved=false,mapPinch=null,mapPointerType='mouse';
 const pinchOf=()=>{const [a,b]=mapPointers.values();return {d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};};
 $('map').onpointerdown=e=>{
  if(!mapPointers.size){mapMoved=false;mapPointerType=e.pointerType;}
  const p=mapPixels(e);mapPointers.set(e.pointerId,{...p,sx:p.x,sy:p.y});
  if(mapPointers.size===2){mapPinch=pinchOf();mapMoved=true;}
  // Capture is a nicety -- it keeps the drag alive when the pointer leaves the
  // canvas -- and it must not be able to take the drag down with it if the
  // browser refuses the id. Without the guard a throw here aborts pointerdown
  // and the map simply stops responding to the mouse.
  try{$('map').setPointerCapture(e.pointerId);}catch{}
 };
 $('map').onpointermove=e=>{
  const q=mapPointers.get(e.pointerId);if(!q)return;
  const p=mapPixels(e),m=$('map').mapTransform;
  if(mapPointers.size>=2){
   mapPointers.set(e.pointerId,{...q,...p});
   if(!m||!mapPinch)return;
   const now=pinchOf();
   let nav=zoomAbout(m,mapNav(),mapPinch.x,mapPinch.y,now.d/mapPinch.d);
   nav=panBy({scale:m.scale/m.zoom*nav.zoom},nav,now.x-mapPinch.x,now.y-mapPinch.y);
   mapPinch=now;$('map').mapNav=nav;redrawMap();
   return;
  }
  if(!mapMoved&&Math.hypot(p.x-q.sx,p.y-q.sy)<5)return;
  // Re-anchored by MERGING into the stored point. An earlier version stored the
  // bare `{x,y}` that `mapPixels` returns and lost the pointer id with it, so
  // the next move failed its own guard -- the map moved once and then stopped
  // dead, which read as the drag breaking rather than as a limit.
  const dx=p.x-q.x,dy=p.y-q.y;
  mapMoved=true;mapPointers.set(e.pointerId,{...q,...p});
  if(!m)return;
  $('map').mapNav=panBy(m,mapNav(),dx,dy);
  redrawMap();
 };
 const endMapPointer=e=>{
  if(!mapPointers.delete(e.pointerId))return;
  if(mapPointers.size<2&&mapPinch){mapPinch=null;updateExplorer();}
  if($('map').hasPointerCapture?.(e.pointerId))$('map').releasePointerCapture(e.pointerId);
 };
 $('map').onpointerup=endMapPointer;
 $('map').onpointercancel=endMapPointer;
 // Zoom about the POINTER, not the centre: zooming about the centre makes the
 // map crawl away from whatever you were trying to look at.
 $('map').onwheel=e=>{
  
  const m=$('map').mapTransform;if(!m)return;
  e.preventDefault();
  const p=mapPixels(e);
  $('map').mapNav=zoomAbout(m,mapNav(),p.x,p.y,Math.exp(-e.deltaY*0.0016));
  redrawMap();updateExplorer();
 };
 // Back to the fitted frame. A zoomed map with no way home is a trap, and the
 // gesture has to be one the drag cannot swallow.
 $('map').ondblclick=()=>{resetMapNav();redrawMap();updateExplorer();toast('Map reset to fit.');};
 $('map').onclick=e=>{
  if(mapMoved){mapMoved=false;return;}
  if(flight)return;
  // A FINGER ON THE THUMBNAIL OPENS THE BIG MAP rather than aiming from it. On
  // a thumbnail a fingertip is twenty yards wide, so a tap that aimed would
  // always aim somewhere near; the big map is where it can land exactly. A
  // mouse is precise at any size and still aims straight from the thumbnail.
  if(!aimViewOpen&&mapPointerType==='touch'){setAimView(true);return;}
  const m=$('map').mapTransform,{x:mx,y:my}=mapPixels(e);
  if(dropState){const q=mapPosition(m,mx,my),p=m.full?course.toLocal(q):q;previewDrop(p);return;}
  if(m.full){setAimView(false);cameraMode('free');const {x,z}=mapPosition(m,mx,my);view.targetPos.set(x,world.height(x,z)+80,z);view.freePitch=-.7;view.updateFreeLook();return;}
  if(round.holeComplete)return;const {x,z}=mapPosition(m,mx,my);setAimPoint({x,z});
 };
 window.addEventListener('keydown',e=>{if(e.code==='Escape'&&swing&&swing.power==null){cancelSwing(true);return;}if(e.code==='Escape'&&!$('shotList').hidden){closeShotList();return;}if(e.code==='Escape'&&!$('menuDrop').hidden){closeMenuDrop();return;}if(e.code==='Escape'&&!$('clockPop').hidden){toggleClockPop(false);return;}if(e.code==='Escape'&&!$('leaveNotice').hidden){$('leaveNotice').hidden=true;return;}
 // AN OPEN PANEL IS ALWAYS ON TOP, so Escape closes it before any tool window.
 // Opening a tool closes the panel (see openTool), never the reverse, so a tool
 // window can only ever sit BEHIND a panel's blur. Escape used to take the tool
 // windows first, which meant the first press shut a window the player could
 // not see and the scorecard in front of them needed a second -- found by the
 // browser smoke test pressing Escape once and seeing nothing change. The tool
 // window is left where it was, for when the panel is gone.
 if(e.code==='Escape'&&aimViewOpen){setAimView(false);return;}
 if(e.code==='Escape'&&panel){stopTour();if(dropState)cancelDrop();panelBack();return;}
 if(e.code==='Escape'&&!$('keysHelp').hidden){toggleKeysHelp(false);return;}if(e.code==='Escape'&&$('app').classList.contains('hud-hidden')){toggleHud(false);return;}if(e.code==='Escape'&&popups?.closeTop())return;if(e.code==='Escape'&&$('app').classList.contains('rh-paused')){setPause(false);gameAudio?.ui?.('back');return;}if(e.code==='Escape'&&appMode==='studio'&&!panel){toggleStudioPause();return;}if(e.code==='Escape'&&hud1&&appMode==='play'&&!tour&&!dropState&&!panel){setPause(true);gameAudio?.ui?.('select');return;}if(e.code==='Escape'){stopTour();if(dropState)cancelDrop();if(panel)gameAudio?.ui?.('back');closePanel();return;}if($('app').classList.contains('rh-paused'))return;if(dropState||panel||['TEXTAREA','SELECT'].includes(document.activeElement.tagName)||(document.activeElement.tagName==='INPUT'&&document.activeElement.type!=='range'))return;if(document.activeElement.type==='range'&&e.code.startsWith('Arrow'))return;if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.code))e.preventDefault();keys.add(e.code);tapped.add(e.code);if(view.config.mode==='free'){if(appMode!=='play')return;if(e.code==='KeyV'||e.code==='KeyC')cameraMode('player');return;}if(appMode!=='play')return;if(e.repeat)return;if(e.code==='Tab'){e.preventDefault();if(hud1){allNumbers=!allNumbers;drawRoundHud();}else toggleKeysHelp();return;}if(e.code==='Slash'&&hud1){toggleKeysHelp();return;}if(e.code==='Enter'){if(!$('nextHoleBar').hidden)$('nextHoleBar').click();else finishShot();}if(e.code==='KeyQ'||e.code==='KeyI')cycleClub(-1);if(e.code==='KeyE'||e.code==='KeyK')cycleClub(1);if(e.code==='KeyA')resetAim();if(e.code==='KeyT'&&!flight)openToolsBox();if(e.code==='KeyG')stepTargetCamera();if(e.code==='KeyR'&&rangeMode&&hud1)toggleRangeBox();if(e.code==='KeyH')toggleHud();if(e.code==='KeyV')cameraMode('free');if(e.code==='KeyM'&&!flight&&!tour)setAimView(!aimViewOpen);if(e.code==='KeyC')cameraMode(view.config.mode==='overview'?'player':'overview');});
 window.addEventListener('keydown',e=>{const dir=dirOfKey(e.code);
  // THE DRAWING SCREEN IS MODAL (layout-draw-ui.js): none of these keys while it
  // is up. This listener is captured on the window and added at start, so it
  // hears a key before the screen's own (added later, same place): R here grew
  // the landscape under the screen and shut the settings (11 December 2026).
  if(document.getElementById('layoutDrawSheet'))return;
  // R on the studio's settings grows the landscape (round 13), unless a word is
  // being typed (the seed). Flying, R stays up: the flying keys say so.
  if(e.code==='KeyR'&&panel==='course'&&!e.repeat&&$('growStudio')&&!$('drawer').hidden){const t=document.activeElement;if(!(t&&(t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&!['range','checkbox','radio'].includes(t.type))))){e.preventDefault();e.stopPropagation();$('growStudio').click();return;}}
  // M in the studio opens the big map, as in a round.
  if(e.code==='KeyM'&&appMode==='studio'&&!panel&&!e.repeat&&!$('world').classList.contains('studio-paused')){e.preventDefault();setAimView(!aimViewOpen);return;}
  // ? in a settings window or a sheet shows every control's explanation (ui-screens.css).
  if(e.key==='?'&&document.activeElement?.closest?.('.popup,#drawer')){e.preventDefault();e.stopPropagation();$('app').classList.toggle('rh-help');return;}
  // Enter and Space press the focused button there. The game's own handler
  // cancels both (they swing and finish a shot), which left a menu driven by
  // arrows with no way to choose (seen 17 October 2026).
  if(!dir&&['Enter','NumpadEnter','Space'].includes(e.code)){const s=focusScope(),b=document.activeElement;if(s&&(b?.tagName==='BUTTON'||b?.tagName==='SUMMARY')&&s.contains(b)){e.preventDefault();e.stopPropagation();b.click();}return;}
  if(!dir)return;const t=document.activeElement;
  // A plain drop-down on a menu row (a seat's Plays with, say) answers as a
  // console's option row does: left and right step its value, up and down
  // move on. A select keeps all four arrows natively, so a d-pad that
  // arrived on one could not leave it (the 1.0 polish; XAG 112).
  if(t?.tagName==='SELECT'&&focusScope()?.contains(t)){
   if(dir==='left'||dir==='right'){const i=Math.max(0,Math.min(t.options.length-1,t.selectedIndex+(dir==='right'?1:-1)));if(i!==t.selectedIndex){t.selectedIndex=i;t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));}e.preventDefault();e.stopPropagation();return;}
   if(moveFocus(dir)){e.preventDefault();e.stopPropagation();}return;
  }
  if(t&&['INPUT','TEXTAREA','SELECT'].includes(t.tagName))return;if(moveFocus(dir)){e.preventDefault();e.stopPropagation();}},true);
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());window.addEventListener('beforeunload',save);
 window.addEventListener('gamepadconnected',e=>toast('Controller connected: '+e.gamepad.id));
}
// The top-bar clock. Lives in the header rather than over the scene: it is a
// setting you reach for, not information you read mid-swing, and the 3D HUD is
// already carrying wind, lie and elevation.
//
// The label is rewritten only when the displayed string would actually change,
// which at real time is once a minute rather than 120 times a second.
let clockText='',clockPhase='';
function updateClock(){
 const d=view?.daylight;if(!d||d.hour===null||!view.solar)return;
 const text=formatClock(d.hour),phase=phaseName(view.solar);
 if(text!==clockText){clockText=text;$('clockLabel').textContent=text;}
 if(phase!==clockPhase){
  clockPhase=phase;
  $('clockIcon').innerHTML=`<i data-lucide="${PHASE_ICONS[phase]}"></i>`;
  icon();
 }
 setClass($('clockButton'),'running',d.rate>0);
 if(!$('clockPop').hidden)syncClockPop();
}

function syncClockPop(){
 const d=view.daylight,solar=view.solar;
 const read=$('clockPop').querySelector('.clock-read');
 if(read){
  read.textContent=formatClock(d.hour);
  $('clockPop').querySelector('.clock-sub').textContent=
   `${phaseName(solar)==='day'?'Daylight':phaseName(solar)==='night'?'Night':phaseName(solar)==='dawn'?'Sunrise':'Sunset'} · sun ${solar.elevation.toFixed(0)}° · ${RATE_LABELS[d.rate]}`;
 }
 const slider=$('timeHour');if(slider&&document.activeElement!==slider)slider.value=d.hour.toFixed(2);
 for(const chip of $('clockPop').querySelectorAll('.time-chip[data-rate]'))
  chip.classList.toggle('active',Number(chip.dataset.rate)===d.rate);
}

function buildClockPop(){
 const d=view.daylight;
 $('clockPop').innerHTML=`<div class="clock-read"></div><div class="clock-sub"></div>
  <input id="timeHour" type="range" min="0" max="23.99" step="0.01" value="${d.hour.toFixed(2)}" aria-label="Hour">
  <h4>Jump to</h4><div class="time-grid">${PRESETS.map(([label,hour])=>`<button class="time-chip" data-hour="${hour}">${label}</button>`).join('')}</div>
  <h4>Time passes</h4><div class="time-grid">${TIME_RATES.map(r=>`<button class="time-chip" data-rate="${r}">${RATE_LABELS[r]}</button>`).join('')}</div>
  <label class="check"><input id="timeSync" type="checkbox" ${d.syncToLocal?'checked':''}> Start at my local time</label>
  <label class="check"><input id="timeGlow" type="checkbox" ${d.glowBall!==false?'checked':''}> Glow ball after dark</label>
  <label class="check"><input id="timeFog" type="checkbox" ${d.fog!==false?'checked':''}> Morning fog &amp; haze</label>
  <label class="check"><input id="timeFloods" type="checkbox" ${d.floodlights?'checked':''}> Floodlight the course</label>
  <p class="note">Poles down alternating sides of every hole, spaced the way a sports field is lit. Off by default: nothing is built into the skyline and nothing is lit until you ask for it.</p>
  ${slider('timeFloodStrength','Floodlight strength',Math.round((d.floodStrength??1)*100),0,200,'%',5)}
  ${slider('timeGlowStrength','Glow ball strength',Math.round((d.glowStrength??1)*100),0,200,'%',5)}
  <p class="note">How bright the floodlights and the glow ball are, against how Fairway tunes them (100%). The glow ball only glows after dark.</p>`;
 const setHour=h=>{claimClock();d.hour=wrapHour(h);view.solar=solarState(d.hour,world.bio.sun);saveDaylight(d);updateClock();};
 $('timeHour').oninput=e=>setHour(Number(e.target.value));
 for(const chip of $('clockPop').querySelectorAll('.time-chip[data-hour]'))
  chip.onclick=()=>setHour(Number(chip.dataset.hour));
 for(const chip of $('clockPop').querySelectorAll('.time-chip[data-rate]'))
  chip.onclick=()=>{claimClock();d.rate=Number(chip.dataset.rate);saveDaylight(d);updateClock();};
 $('timeSync').onchange=e=>{claimClock();d.syncToLocal=e.target.checked;if(e.target.checked)setHour(localHour());else saveDaylight(d);};
 $('timeGlow').onchange=e=>{claimClock();d.glowBall=e.target.checked;saveDaylight(d);};
 $('timeFog').onchange=e=>{claimClock();d.fog=e.target.checked;saveDaylight(d);};
 $('timeFloods').onchange=e=>{claimClock();d.floodlights=e.target.checked;saveDaylight(d);view.setFloodlights(d.floodlights);};
 // Uniform writes the next frame picks up (the lamps and the ball are both set
 // every frame from these): nothing rebuilds. Not `claimClock`: a brightness is
 // not a time, and moving it should not stop the clock following the device.
 wireSliders($('clockPop'));
 $('timeFloodStrength').oninput=e=>{d.floodStrength=Number(e.target.value)/100;saveDaylight(d);};
 $('timeGlowStrength').oninput=e=>{d.glowStrength=Number(e.target.value)/100;saveDaylight(d);};
 syncClockPop();
}

// The hamburger dropdown. Same shape as the sim-time popover so there is one
// pattern for "a small menu hanging off the top bar", not two.
function toggleMenuDrop(open){
 const drop=$('menuDrop');
 const next=open===undefined?drop.hidden:open;
 drop.hidden=!next;
 $('menuNav').setAttribute('aria-expanded',String(next));
 if(next){toggleClockPop(false);icon();}
}
const closeMenuDrop=()=>toggleMenuDrop(false);

function toggleClockPop(open){
 const pop=$('clockPop');
 const next=open===undefined?pop.hidden:open;
 if(next&&(!view?.daylight||view.daylight.hour===null))return;
 pop.hidden=!next;
 $('clockButton').setAttribute('aria-expanded',String(next));
 if(next){closeMenuDrop();buildClockPop();}
}

let gamepadActive=false;
// AUTOMATIC RESOLUTION (F4). The decision is auto-resolution.js; this feeds it
// one interval per rendered frame and applies the answer. The tier (and the
// display's own pixel ratio) set the ceiling, and a change of either starts it
// again from the sharpest step. Held, not reset, while the page is hidden or the
// loading screen is up: those frames say nothing about play.
const autoRes=createAutoResolution();let autoResKey='';
function autoResolutionNote(){
 const n=$('gfxAutoResNow');if(!n)return;
 const s=view?.resolutionScale??1;
 n.textContent=!graphics.autoResolution?'':s<1?`Drawing at ${Math.round(s*100)}% of this setting's resolution right now.`:'Drawing at full resolution right now.';
}
function autoResolutionFrame(now,interval){
 if(!view)return;
 // Measure this device sets the resolution itself (its "half the pixels"
 // reading) and must not have it put back under it, whichever way the switch is.
 if(benchProbe){autoRes.hold(now);return;}
 if(!graphics.autoResolution){if(view.resolutionScale!==1){autoRes.stop(now);view.setResolutionScale(1);autoResolutionNote();}autoResKey='';return;}
 const key=graphics.quality+':'+view.pixelCeiling();
 if(key!==autoResKey){autoResKey=key;autoRes.setCeiling(view.pixelCeiling(),now);if(view.resolutionScale!==1){view.setResolutionScale(1);autoResolutionNote();}}
 // NOT JUDGED IN THE MENUS (18 October 2026): a menu or an open sheet is busy
 // drawing its own cards -- course pictures and the tiny models, 50-190 ms of
 // script at a time -- and those stutters said nothing about what the course
 // costs to draw, yet stepped the resolution down, so a round began blurred and
 // took four to eight seconds to sharpen (the text-size journey caught it). The
 // menus, a sheet and the loading screen hold the step; play judges it.
 if(document.hidden||appMode!=='play'||panel||$('generating')?.hidden===false){autoRes.hold(now);return;}
 const scale=autoRes.sample(interval,now,graphics.frameCap);
 if(scale!==view.resolutionScale){view.setResolutionScale(scale);autoResolutionNote();}
}
// THE GRAPHICS CAN BE TAKEN AWAY (5 December 2026: the owner's Mac froze with
// no word). The browser may drop the 3D drawing at any time; the loop stops
// asking for frames, and a box in the version notice's style says so in the
// words graphics-lost.js picks. Nothing is saved here: save() already runs
// after every stroke and on `beforeunload`, so the Reload saves the round.
let graphicsDown=false,creationReason='';
function onGraphicsLost(e){
 e.preventDefault();if(graphicsDown)return;graphicsDown=true;
 const w=graphicsLost({phase:'running',saved:appMode==='play'&&!rangeMode&&!challenge&&!challengeStarting&&online?.phase!=='playing',fromDisk:location.protocol==='file:'});
 const box=document.createElement('div');box.id='graphicsLost';box.className='version-notice';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.style.zIndex=210;// over the loading screen and the splash
 box.innerHTML=`<div><h2></h2>${w.lines.map(()=>'<p></p>').join('')}<div class="version-actions">${w.buttons.includes('reload')?'<button class="primary">Reload</button>':''}</div></div>`;
 box.querySelector('h2').textContent=w.title;box.querySelectorAll('p').forEach((p,i)=>p.textContent=w.lines[i]);
 const b=box.querySelector('button');if(b)b.onclick=()=>location.reload();
 document.body.append(box);b?.focus();
 // No key reaches the game behind the box (a swing, a shot); Enter or Space
 // still press the focused Reload, which is the browser's own default.
 window.addEventListener('keydown',k=>k.stopImmediatePropagation(),true);
}
function tick(now){
 if(graphicsDown)return;
 requestAnimationFrame(tick);
 // A cap trades refresh for headroom: skip the frame instead of rendering one
 // the display will not show. Zero means follow the display.
 if(graphics.frameCap&&now-lastTick<1000/graphics.frameCap-.5)return;
 diagnosticFrames.sample(now-lastTick);
 recordFrame(now);
 if(gameAudio&&view?.world&&now-lastSoundScene>1000){lastSoundScene=now;updateSoundScene();}
 autoResolutionFrame(now,now-lastTick);
 const dt=Math.min((now-lastTick)/1000,.05);lastTick=now;
 updateClock();
 const pad=navigator.getGamepads?.()?.find?.(p=>p&&p.mapping==='standard');
 if(!!pad!==gamepadActive)gamepadActive=!!pad;
 const pressed=i=>pad?.buttons[i]?.pressed&&!gamepadLast[i];
 // A controller button skips a hole's introduction and is not acted on --
 // except Start, which skips and pauses (the Menu button's part).
 if(pad&&intro.skippable()&&pad.buttons.some((b,i)=>b.pressed&&!gamepadLast[i])){const start=pressed(9);endIntro('pad');gamepadLast=pad.buttons.map(b=>b.pressed);if(start)gamepadLast[9]=false;}
 if(pad&&focusScope()){menuPad(pad,pressed,now);gamepadLast=pad.buttons.map(b=>b.pressed);}
 else if(pad){if(pressed(9)&&hud1&&appMode==='play'&&!panel){setPause(true);gamepadLast=pad.buttons.map(b=>b.pressed);}if(pressed(1)){if(panel)closePanel();else finishShot();}if(!panel&&!dropState){if(pressed(14))nudgeDot(-.25,0);if(pressed(15))nudgeDot(.25,0);if(pressed(12))nudgeDot(0,-.25);if(pressed(13))nudgeDot(0,.25);if(pressed(2))setDot({x:0,y:0});if(pressed(4))cycleClub(-1);if(pressed(5))cycleClub(1);if(pressed(3))cameraMode(view.config.mode==='overview'?'player':'overview');}gamepadLast=pad.buttons.map(b=>b.pressed);}else gamepadLast=[];
 // The menu's pass; anywhere else its dark is never left over the picture.
 if(appMode==='menu'&&menuBackdrop)passBackdrop(dt);else if(menuFadeShown)setMenuFade(0);
 if(appMode!=='menu'&&!tour&&!panel&&!dropState&&view.config.mode==='free'){const k=c=>keys.has(c)?1:0;view.moveFree(dt,k('KeyW')-k('KeyS')-(Math.abs(pad?.axes[1]||0)>.15?pad.axes[1]:0),k('KeyD')-k('KeyA')+(Math.abs(pad?.axes[0]||0)>.15?pad.axes[0]:0),k('KeyR')-k('KeyF'),keys.has('ShiftLeft')||keys.has('ShiftRight'));view.rotateFree((k('ArrowLeft')-k('ArrowRight'))*dt*260+(Math.abs(pad?.axes[2]||0)>.15?-pad.axes[2]*dt*260:0),(k('ArrowDown')-k('ArrowUp'))*dt*220+(Math.abs(pad?.axes[3]||0)>.15?pad.axes[3]*dt*220:0));drawMap($('map'),flight?.replay?view.course:course,flight?.replay?lastShot.shot.origin:round.position,round.candidates,true,view.camera.position,flight||dropState?null:aimPoint,view.elapsed);setText($('flightAltitude'),Math.round(view.camera.position.y-world.height(view.camera.position.x,view.camera.position.z))+' m above ground');}
 if(appMode==='play'&&!panel&&!dropState&&!flight&&!round.holeComplete&&view.config.mode!=='free'){const held=c=>keys.has(c)||tapped.has(c);let turn=(held('ArrowRight')?1:0)-(held('ArrowLeft')?1:0),power=(held('ArrowUp')?1:0)-(held('ArrowDown')?1:0);if(pad){if(Math.abs(pad.axes[0])>.15)turn+=pad.axes[0];if(Math.abs(pad.axes[1])>.15)power-=pad.axes[1];}if(!power)reachHeldFor=0;if(swing)turn=power=0;if(turn||power){if(turn)aimTurned=true;aim+=aimDelta(turn,dt*18);if(power)walkReach(power,dt);touchAim();updateAim();view.setCamera(round.position,aim);}}
 drawCoach();
 // A finger or mouse stroke is drawn on its samples; the clock only uncovers
 // Hard's yards once the thumb has been still a moment. A controller's stick
 // has no events, so it is read here (`padStroke`).
 if(pad&&appMode==='play'&&!panel&&!dropState)padStroke(pad,now);
 // A finger or mouse that has stopped after the strike ends the follow-through.
 if(swing?.kind==='stroke'&&!swing.pad&&swing.st?.result&&throughDone(swing.st,now))strikeStroke();
 if(swing?.kind==='stroke'&&swing.st&&(now-swing.stillAt>150)!==swing.drawnStill){drawStroke(now);drawMeter(now);}
 // The swing pad comes and goes with the swing box, and dims while it waits.
 if(padOpen||!$('swingPad')?.hidden){const show=padShows();if(`${show}${show&&!swing&&!canSwing()}`!==padKey)drawSwingPad();}
 // Once per rendered frame, whether or not the aim block above ran: a tap is
 // owed to the next frame that can use it, not saved up behind an open panel.
 tapped.clear();
 // THE BIG MAP GIVES WAY to anything that needs the screen: a ball in the air,
 // a panel, the flyover, the menu. Checked every frame for the same reason as
 // the reading tools below -- each of those starts several ways.
 if(aimViewOpen&&(flight||panel||tour||appMode==='menu'))setAimView(false);
 // A BALL IN THE AIR CLEARS THE SCREEN: the shot panel, the cameras, the aim
 // pad and the like step aside until it settles, leaving the top bar, the
 // wind, the map and the shot panel. Every frame, for the same reason as the
 // line above -- a flight starts and ends several ways.
 if($('world').classList.contains('in-flight')!==!!flight)$('world').classList.toggle('in-flight',!!flight);
 // The panel's carry and total count up with the ball, so they are drawn every
 // frame of a flight, not once at its start the way the flight bar's fixed
 // numbers were.
 if(flight)drawLiveTiles();
 // While the scorecard is up, the hole is on screen behind it: every tracer of
 // it, from a slow orbit that keeps tee and green in the same frame.
 if(summaryCamera&&!flight){holeSummary+=dt;view.summaryOrbit(holeSummary);}
 // The Flyover (camera-tours.js makeFlyover): the hole's sweep, ended by
 // stopTour when it is done (the device watch's: the circle); the green's
 // reading stays off throughout (startTour). `frozen`: lab.flyover's held
 // second, which neither advances nor ends.
 if(tour){if(tour.frozen==null)tour.elapsed+=dt;const pose=tour.path.pose(tour.elapsed);setText($('flightAltitude'),pose.phase==='circle'?'Hole flyover · Circling the hole':'Hole flyover · Along the hole');drawMap($('map'),course,round.position,round.candidates,true,pose.eye,null,view.elapsed,!!round?.shortTees);view.targetPos.copy(pose.eye);view.targetLook.copy(pose.target);view.camera.position.copy(pose.eye);view.look.copy(pose.target);if(pose.done&&tour.frozen==null)stopTour();}
 if(flight){const heardFrom=flight.elapsed;flight.elapsed+=dt*FLIGHT_PLAYBACK*timeScale*(flight.rate||1);playFlightSounds(flight,heardFrom);showFlightMoments(flight,heardFrom);const pts=flight.result.points;while(flight.index<pts.length-1&&pts[flight.index+1].t<flight.elapsed)flight.index++;const a=pts[flight.index],b=pts[Math.min(flight.index+1,pts.length-1)],f=clamp((flight.elapsed-a.t)/(b.t-a.t||1),0,1),p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f};
  // The drawn ball skips a little while it rolls (roll-hop.js); `p` itself, which
  // the trail and the camera use, is the simulated position, untouched.
  flight.hop??=createRollHop(seedFor(flight.result));
  // Touching at both ends of the step, each against its own ground: on a slope
  // the ground under the midpoint is not the ground under either end.
  const ground=q=>course.height(q.x,q.z)+BALL_R+.004>=q.y,rolling=ground(a)&&ground(b),hopSpeed=Math.hypot(b.x-a.x,b.z-a.z)/((b.t-a.t)||1);
  const lift=flight.hop.step(dt*FLIGHT_PLAYBACK*timeScale,hopSpeed,course.surface(p.x,p.z),rolling&&flight.elapsed<flight.result.time);
  view.rollHopLift=lift;view.setBall(lift?{...p,y:p.y+lift}:p);flight.hold=(flight.hold||0)+dt*timeScale;flight.at=p;
  // THE ATTENDED PIN: on a shot the physics play with the pin out (on the
  // green, or the putter in hand), it stands in the cup until the ball is
  // within PIN_ATTEND_M, then lifts clear before the ball arrives.
  {const r=flight.record,pin=(flight.replay?view.course:course).pin;
   if(pinOutOf(r)&&Math.hypot(p.x-pin.x,p.z-pin.z)<PIN_ATTEND_M)view.liftFlag();}
  if(now-lastMapFrame>60){lastMapFrame=now;redrawMap();}
  // THE CAMERA DURING A SHOT. A putt keeps its own follow camera; a full shot
  // is filmed by the television pair (tv-camera.js) -- the tee camera turning
  // with the ball, then the landing camera -- and once the ball stops, the
  // camera flies up to show the whole shot, if the player has that on.
  // FOLLOW THE FLIGHT IS THE DEFAULT AGAIN (the owner, 19 November 2026):
  // the camera trails the ball on a line fixed at the strike (camera.js
  // chasePose, puttChasePose), so it never circles it; the television pair
  // is kept as Camera settings' other shot camera (`shotCamera: 'tv'`).
  const watching=view.config.follow&&!['overview','free'].includes(view.config.mode);
  const tvOn=watching&&view.config.shotCamera==='tv'&&flight.tv&&!flight.result.puttStroke;
  if(flight.camBearing===undefined)flight.camBearing=flight.result.puttStroke?(flight.replay?flight.aim:aim)*Math.PI/180:shotBearing(flight.result.points);
  if(flight.reviewing){}
  else if(tvOn){if(!flight.tvStarted){flight.tvStarted=true;view.tvShot(flight.tv);}view.tvFollow(p,flight.elapsed);}
  else if(flight.result.puttStroke){view.puttChase(p,flight.camBearing,!flight.puttChased);flight.puttChased=true;}
  else if(flight.hold>=CAMERA_HOLD)view.chase(p,flight.camBearing);
  if(flight.elapsed>=flight.result.time&&!flight.reviewing){flight.reviewing=true;flight.momentWait=0;if(hud1&&!flight.replay)showShotCard(cardRecord(),true,apexOf(flight.result.points));}
  // THE CAMERA STAYS FOR THE SPLASH (presentation.js momentHold): the shot
  // card shows at once, but the whole-shot view and the end-of-shot hold wait
  // that many real seconds -- none unless the flight ended in a splash. Own
  // shots, replays and shots watched online all come through here.
  const momentHeld=flight.elapsed>=flight.result.time&&(flight.momentWait+=dt)>=momentHold(flight.result);
  if(momentHeld&&!flight.reviewAsked){flight.reviewAsked=true;if(watching&&!flight.result.puttStroke&&view.config.review!==false){const pose=planReview({points:flight.result.points,toWorld:q=>view.course.toWorld(q),groundAt:(x,z)=>view.world.height(x,z),trees:view.world.trees,fov:view.camera.fov,aspect:view.camera.aspect});if(pose){view.tvReview(pose);flight.reviewed=true;}}}view.setTrail(flight.result.puttStroke?[]:trailUpTo(pts,flight.elapsed-TRACER_LAG,flight.index+1));if(momentHeld){if(flight.replay){flight.endHold=(flight.endHold||0)+dt;liveLine(`Final lie · returning in ${Math.max(0,Math.ceil(REPLAY_HOLD_SECONDS-flight.endHold))}s`);if(replayFinished(flight.elapsed,flight.result.time,flight.endHold))finishShot();}else{flight.endHold=(flight.endHold||0)+dt;const need=flight.reviewed?REVIEW_HOLD_SECONDS:flight.result.holed?HOLED_HOLD_SECONDS:SHOT_HOLD_SECONDS;liveLine(`Final lie · playing on in ${Math.max(0,Math.ceil(need-flight.endHold))}s`);if(shotSettled(flight.elapsed,flight.result.time,flight.endHold,need)){finishShot();sendPlayer();}}}}
 if(!flight&&!dropState&&view.config.mode!=='free'&&now-lastMapFrame>80){lastMapFrame=now;drawMap($('map'),course,round.position,round.candidates,view.config.mode==='overview',view.camera.position,computerUp()?null:aimPoint,view.elapsed,!!round?.shortTees);}
 // The reading tools come off while the ball is moving. Driven from the state
 // every frame rather than flipped at the two ends of a shot: a shot starts and
 // finishes several ways -- struck, replayed, skipped, settled -- and a flag set
 // at each of them is one that eventually gets missed at one of them. It did,
 // when this lived in updateExplorer, which does not run per shot.
 // (Nor in the menu: the showcase is a picture, not a hole in play.)
 view.setReadingHidden(!!flight||introSweeping()||appMode==='menu');
 // Not while the graphics card is preparing a new course (GolfView.ready):
 // a frame drawn then uses programs the driver has not finished, and blocks
 // the page until it has -- the loading screen froze during a wait that is
 // meant to leave it moving. The overlay is up; the frame it would cover is
 // drawn by `ready` itself as soon as the programs are done.
 // The Phone tier's flight rule (renderer.js `cullFlying`): the flyover, or
// the player's own free flight -- never the benchmark's placed camera.
// A hole's introduction: ended now if anything else took the camera, so its
// card never outlives its flight by a frame; the sweep counts as flying.
stepIntro(now);
view.flyingView=!!tour||introSweeping()||view.config.mode==='free'&&!benchProbe&&watchPhase!=='above';
if(!view.readying){if(benchProbe)benchFrame(now,dt);else{const r0=performance.now();view.render(dt);lastRenderMs=performance.now()-r0;lastFrameTris=view.renderer.info.render.triangles;if(watchProbe){const done=watchProbe;watchProbe=null;done(view.probeDevice());}}}
 setWindArrow();
 // Not over a finished hole: "0.0 FEET TO HOLE" read on after the ball dropped.
 const worldLabels=!flight&&view.config.mode!=='free'&&!round?.holeComplete;
 // ON THE GREEN THE MARKER IS THE ONLY DISTANCE THERE IS, because the
 // flagstick has been pulled and there is nothing left out there to judge
 // against. So it stops being a thing floating over the pin that can drift off
 // the edge, and becomes a marker that clamps to the nearest edge and turns to
 // point at the cup. Everywhere else it behaves as it did -- over the flag,
 // hidden when the flag is not in view.
 const pin=course.pin,pinTop={x:pin.x,y:course.height(pin.x,pin.z)+(ballOnGreen?.2:6),z:pin.z};
 const flagEl=$('flagLabel');
 placeShotCard(now);
 // The moved map and shot numbers, kept in place as the screen changes.
 if(now-hudPlacesAt>200){hudPlacesAt=now;drawHudPlaces();}
 // The narrow-screen rule hides this marker, which is right everywhere except
 // on the green, where it is the only distance there is. The class is what
 // lets the stylesheet tell those two apart.
 setClass(flagEl,'putting',!!ballOnGreen);
 if(ballOnGreen&&worldLabels){
  const m=view.projectMarker(pinTop,hudInsets(now));
  setStyle(flagEl,'left',m.x+'px');setStyle(flagEl,'top',m.y+'px');
  setStyle(flagEl,'visibility','visible');
  setClass(flagEl,'edge',m.clamped);
  setStyle(flagEl,'--point',m.angle.toFixed(1)+'deg');
 }else{
  const label=view.project(pinTop);
  // The marker hangs above its point (about 46 px drawn); under the hole card
  // it is pushed down to just below the card.
  const card=label.visible&&holeCardRect(now);
  const y=card&&label.x>card.left-40&&label.x<card.right+40&&label.y<card.bottom+50?card.bottom+50:label.y;
  setStyle(flagEl,'left',label.x+'px');setStyle(flagEl,'top',y+'px');
  setStyle(flagEl,'visibility',label.visible&&worldLabels?'visible':'hidden');
  setClass(flagEl,'edge',false);
 }
 // THE LAUNCH NUMBERS (round 13, frame c-flight): a thin strip above the meter
 // while the ball is in the air, fading as it lands -- gone before the next shot.
 {const ls=$('rhLaunch'),sh=latest?.shot;
  const on=!!(ls&&hud1&&flight&&!flight.replay&&sh&&Number.isFinite(sh.speed)&&!flight.result?.puttStroke&&flight.elapsed<(flight.result?.hang||0));
  if(ls){if(on&&ls.launchFor!==flight){ls.launchFor=flight;const axis=Number(sh.spinAxis)||0;
    ls.innerHTML=[[(sh.speed/MPH).toFixed(1),'MPH'],[(Number(sh.vla)||0).toFixed(1)+'°','LAUNCH'],[Math.round(Number(sh.spin)||0),'RPM'],[Math.abs(axis).toFixed(1)+(axis<0?' L':axis>0?' R':''),'AXIS']].map(([v,k])=>`<span><b>${v}</b><small>${k}</small></span>`).join('');}
   setClass(ls,'on',on);}}
 // The rise to the hole, beside its distance (round 13: it left the top left).
 if($('pinRise')){const r=(course.height(pin.x,pin.z)-course.height(round.position.x,round.position.z))*3.28084;setHtml($('pinRise'),`${r<-.5?'↘':r>.5?'↗':'→'} ${Math.abs(r).toFixed(0)} FT`);}
 // THE AIM POINT, read where you are looking rather than in a bar at the bottom.
 // Lower than the pin's marker (3 m against 6) because it marks a spot on the
 // ground, not a flag, and a label floating at flag height over bare fairway
 // reads as another pin.
 if($('aimLabel')){
  const a=aimPoint;
  // Hidden when it would sit on top of the flag: within 8 m the two markers
  // overlap and you get one unreadable pile instead of two labels.
  const nearPin=a&&Math.hypot(a.x-pin.x,a.z-pin.z)<8;
  // ON THE GREEN it is shown for every golfer: since the putt preview went (14
  // October 2026) the aim point is how far you mean to hit the putt, as it
  // always was off a monitor. (By hand it used to be hidden there, because the
  // roll preview drew where the putt finished.)
  // While the player is aiming the pin's label has faded out, so there is no
  // pile for the 8 m rule to prevent; it applies only at rest. Without this the
  // aim label vanished as the aim crossed the pin (owner, 11 October 2026).
  const holeKey=`${round.uid}:${round.hole}`;
  if(holeQuietKey!==holeKey){holeQuietKey=holeKey;holeQuietFrom=null;}
  if(holeQuietFrom===null&&appMode==='play'&&$('generating')?.hidden!==false)holeQuietFrom=now;
  const quiet=!rangeMode&&!tour&&(holeQuietFrom===null||intro.busy()||!$('turnFlash')?.hidden||(turnFlashHole!==holeKey&&now-holeQuietFrom<HOLE_QUIET_WAIT));
  const recent=now-aimTouchedAt<AIM_LABEL_HOLD;
  const show=!!a&&worldLabels&&(!nearPin||recent)&&!dropState&&!quiet;
  setHidden($('aimLabel'),!show);
  // THE TWO LABELS TAKE TURNS (10 October 2026, the owner's call). They sat side
  // by side and from the tee often on top of each other -- "340 YARDS TO HOLE"
  // over "257 TO AIM POINT". Now the pin's distance is the one at rest; moving
  // the aim fades it out and the aim point's in, and a moment after the aim
  // stops the two change back. The stylesheet does the fading.
  const aiming=show&&recent;
  setClass($('aimLabel'),'faded',!aiming);
  setClass(flagEl,'faded',aiming||quiet);
  if(show){
   const q=view.project({x:a.x,y:course.height(a.x,a.z)+.15,z:a.z});
   setStyle($('aimLabel'),'left',q.x+'px');setStyle($('aimLabel'),'top',q.y+'px');
   setStyle($('aimLabel'),'visibility',q.visible?'visible':'hidden');
   const d=Math.hypot(a.x-round.position.x,a.z-round.position.z);
   setText($('aimLabelDistance'),d<10?`${(d/.3048).toFixed(1)} ft`:String(Math.round(d/YARD)));
   // RISE TO THE AIM POINT, in feet, the same convention the map footer uses
   // for the pin. Shown even at zero rather than appearing past a threshold:
   // the aim point moves continuously, and a readout that blinks in and out
   // as it crosses a boundary is worse than one that sometimes says nothing
   // is happening. `course.height` is hole-local, which is what `a` already is.
   if($('aimLabelRise')){
    const rise=(course.height(a.x,a.z)-course.height(round.position.x,round.position.z))*3.28084;
    setText($('aimLabelRise'),`${rise<-.5?'↘':rise>.5?'↗':'→'} ${Math.abs(rise).toFixed(0)} FT`);
   }
   // WHAT IS LEFT FROM THE AIM POINT TO THE HOLE (owner, 20 October 2026), so
   // the leave is read without doing the subtraction. Pin and aim are both
   // hole-local; feet inside ten metres, as the other two distances switch.
   if($('aimLabelLeave')){
    const left=Math.hypot(a.x-pin.x,a.z-pin.z);
    setText($('aimLabelLeave'),leaveText(left));
   }
  }
 }
 // NEXT HOLE, ON THE COURSE (owner, 20 October 2026). Closing the scorecard
 // after a hole-out leaves the shot lines orbiting with no way on but the
 // menu; this button is the way on, and on a finished round it reopens the
 // final card. Not while the scorecard is still on its way (completionTimer):
 // the hole-out banner and the XP have the screen then.
 {const nb=$('nextHoleBar');if(nb){const on=appMode==='play'&&!menuBackdrop&&!rangeMode&&!!round.holeComplete&&!completionTimer&&!panel&&!flight&&!tour&&!dropState;
  if(nb.hidden===on){nb.hidden=!on;if(on)$('nextHoleLabel').textContent=round.finished?'FINAL SCORECARD':`NEXT HOLE · ${round.hole+2}`;}}}
}
try{
 // Text size first: the view measures its canvas as it is built.
 applyUiScale();addEventListener('resize',applyUiScale);
 globalThis.__splashStep?.('Starting the renderer',.12);
 // The browser's own reason a context could not be made (three only throws
 // its generic text): it tells a page Chrome has blocked after a crash apart
 // from a browser without WebGL 2 (graphics-lost.js).
 $('scene').addEventListener('webglcontextcreationerror',e=>{creationReason=e.statusMessage||'';});
 view=new GolfView($('scene'),graphics.quality);
 $('scene').addEventListener('webglcontextlost',onGraphicsLost);
 // Given back: a fresh page rebuilds every texture and program the simplest
 // correct way, and the autosave carries the round across.
 $('scene').addEventListener('webglcontextrestored',()=>location.reload());
 // The green reading's defaults (READING_DEFAULT): on from the first round.
 for(const [k,v] of Object.entries(READING_DEFAULT))view.config[k]??=v;
 // No graphics card, no tier chosen: start on Low (graphics.js isSoftwareRenderer).
 if(!hasSavedGraphics()&&graphics.quality!=='low'){try{const gl=view.renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),name=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);if(isSoftwareRenderer(name)){graphics={...graphics,quality:'low'};view.applyQuality('low');}}catch{}}
 globalThis.__splashStep?.('Growing the first hole',.3);

 gameAudio=createGameAudio();
 // The saved cue switches, before the first course is built. `build` re-applies
 // them per course, because the ground material is rebuilt with the world.
 view.setGroundCues(graphics);view.setTerrainShadows(graphics.terrainShadows);view.setGroundBake(graphics.groundBake);view.setReflections(graphics.reflections);view.setFloodShadows(graphics.floodlightShadows);view.setDistantFlags(graphics.distantFlags);
 // A saved round is parsed but not loaded: it waits until the player asks to
 // continue it, so opening Fairway shows the menu rather than someone else's
 // half-finished hole.
 try{const stored=localStorage.getItem('fairway-round-v1');if(stored){const d=JSON.parse(stored);staleGenerator=validateSave(d);pendingRound=Round.restore(d.round);shotLog={uid:pendingRound.uid,list:normaliseShots(d.shots)};settings=d.settings?.range?courseFallback(d.settings):{...DEFAULT_COURSE,...d.settings};if(pendingRound.holes===3){pendingRound=new Round({players:pendingRound.players,mode:pendingRound.mode,holes:9,gimme:pendingRound.gimme});staleGenerator=false;}applyRoundCamera(d.camera);}}catch{pendingRound=null;}
 adoptDeviceBag();syncClubs();delete settings.flightProfile;
 await whileGenerating('Starting Fairway…',()=>loadMenuBackdrop(),true);
 bind();layout=createLayout($('world'));popups=createPopups($('world'),{onChange:icon,clearOf:'#rhTools,#rhCards,.shot-tiles,.minimap'});icon();requestAnimationFrame(tick);
 openMenu();
 if(!profiles)showWelcome();
 // THE SPLASH WAITS FOR SMOOTH FRAMES. The menu hole's first real frames carry
 // one-off costs the loading work cannot reach -- the first render with a moving
 // camera, the cull's first sort, the grass ring -- and one of them landed in
 // the splash's fade: 133 ms on Ultra, a visible stutter on the first thing a
 // player sees (the owner). So the loop runs and the menu opens under the
 // splash, and it fades only once frames come steadily, or after two seconds
 // whatever happens, so a slow machine is never kept on a black screen.
 globalThis.__splashStep?.('Ready',.95);
 await smoothFrames();
 globalThis.__splashStep?.('Ready',1);
 dismissSplash();
}catch(e){console.error(e);dismissSplash();const w=graphicsLost({phase:'startup',message:[e?.message,creationReason].filter(Boolean).join(' '),fromDisk:location.protocol==='file:'});$('world').innerHTML=`<div class="fatal"><div><h1>${escape(w.title)}</h1>${w.lines.map(l=>`<p>${escape(l)}</p>`).join('')}<p>${escape(w.detail)}</p></div></div>`;}

// THE ARCHITECT'S DIALS SAY WHAT THEY DO (the owner's review): when a choice
// with a `describe` changes, its sentence under the list follows.
document.addEventListener('change',e=>{const k=e.target?.id,f=FIELD[k];if(!f?.describe)return;const note=document.getElementById(k+'Note');if(note)note.textContent=f.describe[e.target.value]||'';});
