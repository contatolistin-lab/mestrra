import type { ReelMusicTrack } from "./reels";

const BASE = "https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/";
const LICENSE_URL = "https://creativecommons.org/publicdomain/zero/1.0/";

type Seed = [path: string, mood: string, duration: string];

const seeds: Seed[] = [
  [
    "chosic.com/Loyalty_Freak_Music_-_04_-_Dirty_shoes_blues(chosic.com).mp3",
    "Jazz · swing",
    "7:46",
  ],
  [
    "chosic.com/Peter_Gresser_-_03_-_No_Rocking_in_the_Jazzhands_Zone-1(chosic.com).mp3",
    "Jazz · swing",
    "1:51",
  ],
  ["chosic.com/US_Army_Blues_-_11_-_Walk_That_Dog(chosic.com).mp3", "Jazz · swing", "8:19"],
  [
    "chosic.com/Moore_and_Gardner_-_06_-_Chinese_Blues_1916_George_Gershwin_piano_roll(chosic.com).mp3",
    "Jazz · swing",
    "4:17",
  ],
  ["chosic.com/Malaventura_-_13_-_Convicted_Jazz_Drones(chosic.com).mp3", "Jazz · swing", "6:59"],
  ["chosic.com/Anonymous420_-_03_-_Echo_Blues_Effect(chosic.com).mp3", "Jazz · swing", "5:59"],
  ["chosic.com/US_Army_Blues_-_02_-_Main_Stem(chosic.com).mp3", "Jazz · swing", "6:21"],
  ["chosic.com/John_Bartmann_-_13_-_Robot_Gypsy_Jazz(chosic.com).mp3", "Jazz · swing", "2:45"],
  ["freepd.com/Bass Meant Jazz.mp3", "Jazz · swing", "4:40"],
  ["freepd.com/Hillbilly Swing.mp3", "Jazz · swing", "7:07"],
  ["freesound.org/466226__prime45__change-to-blues-loop.mp3", "Jazz · swing", "7:48"],
  ["freemusicarchive.org/John Bartmann - Robot Gypsy Jazz.mp3", "Jazz · swing", "2:45"],
  ["freemusicarchive.org/oji - lovely bluesy ditty..mp3", "Jazz · swing", "4:51"],
  [
    "freemusicarchive.org/Wilbur C. Sweatman's Original Jazz Band - Lucille.mp3",
    "Jazz · swing",
    "7:49",
  ],
  ["freemusicarchive.org/King Oliver's Creole Jazz Band - Just Gone.mp3", "Jazz · swing", "6:28"],
  ["freemusicarchive.org/HoliznaCC0 - 3 (jazz).mp3", "Jazz · swing", "6:45"],
  [
    "freemusicarchive.org/Mamie Smith and her Jazz Hounds - Wabash Blues.mp3",
    "Jazz · swing",
    "6:06",
  ],
  ["freemusicarchive.org/HoliznaCC0 - 1 (jazz).mp3", "Jazz · swing", "5:08"],
  [
    "freemusicarchive.org/Sam Gas Can - Cold Winter Blues (Lucille Hegamin And The Dixie Daisies).mp3",
    "Jazz · swing",
    "2:58",
  ],
  ["freemusicarchive.org/Sara Martin - Achin' Hearted Blues.mp3", "Jazz · swing", "6:07"],
  ["freemusicarchive.org/Loyalty Freak Music - Dirty shoes blues.mp3", "Jazz · swing", "7:46"],
  ["freemusicarchive.org/Frank Curtis - The Ragtime Curate.mp3", "Jazz · swing", "5:44"],
  ["freemusicarchive.org/Handys Orchestra - That Jazz Dance.mp3", "Jazz · swing", "5:53"],
  [
    "freemusicarchive.org/Moore and Gardner - Chinese Blues (1916, George Gershwin piano roll).mp3",
    "Jazz · swing",
    "4:17",
  ],
  ["freemusicarchive.org/James I. Lent - The Ragtime Drummer.mp3", "Jazz · swing", "4:28"],
  [
    "freemusicarchive.org/Edith Wilson and Johnny Dunn's Original Jazz Hounds - Take It 'Cause It's All Yours.mp3",
    "Jazz · swing",
    "6:04",
  ],
  [
    "freemusicarchive.org/M.J. OConnell - When Ragtime Rufus Rags the Humoresque.mp3",
    "Jazz · swing",
    "4:49",
  ],
  [
    "freemusicarchive.org/Turntable Trainwreck - Cubicle 38 Droplift Blues.mp3",
    "Jazz · swing",
    "3:38",
  ],
  ["chosic.com/Loyalty_Freak_Music_-_03_-_MEGA_METAL(chosic.com).mp3", "Rock · guitarra", "7:54"],
  ["chosic.com/Loyalty_Freak_Music_-_04_-_ULTRA_METAL(chosic.com).mp3", "Rock · guitarra", "6:39"],
  [
    "chosic.com/Monplaisir_-_13_-_10_bucks_guitar_and_dental_floss_strings_3(chosic.com).mp3",
    "Rock · guitarra",
    "3:49",
  ],
  ["chosic.com/John_Bartmann_-_17_-_Secret_Agent_Rock(chosic.com).mp3", "Rock · guitarra", "6:30"],
  [
    "chosic.com/Loyalty_Freak_Music_-_13_-_Ghost_Surf_Rock(chosic.com).mp3",
    "Rock · guitarra",
    "4:07",
  ],
  ["chosic.com/Loyalty_Freak_Music_-_01_-_HYPRA_METAL(chosic.com).mp3", "Rock · guitarra", "1:19"],
  ["chosic.com/Loyalty_Freak_Music_-_02_-_MAXI_METAL(chosic.com).mp3", "Rock · guitarra", "7:01"],
  ["chosic.com/Loyalty_Freak_Music_-_07_-_GIGA_METAL(chosic.com).mp3", "Rock · guitarra", "8:06"],
  ["chosic.com/Loyalty_Freak_Music_-_06_-_SUPER_METAL(chosic.com).mp3", "Rock · guitarra", "4:30"],
  ["freepd.com/Funkeriffic.mp3", "Rock · guitarra", "5:15"],
  ["freepd.com/Horroriffic.mp3", "Rock · guitarra", "3:30"],
  ["freesound.org/627040__herb__aiva-cyberpunk-ambient.mp3", "Rock · guitarra", "1:19"],
  ["freesound.org/167809__andymanister__one-thing_cello-and-guitar.mp3", "Rock · guitarra", "2:15"],
  ["freesound.org/470766__prime45__rock-music-loop.mp3", "Rock · guitarra", "3:01"],
  ["freesound.org/567226__roses1401__go-out-rock.mp3", "Rock · guitarra", "3:57"],
  ["freesound.org/391971__maxlandergard__guitar-and-bass.mp3", "Rock · guitarra", "1:38"],
  [
    "freesound.org/167811__andymanister__one-thing-cafe-scene-guitar.mp3",
    "Rock · guitarra",
    "1:59",
  ],
  ["freesound.org/331234__deleted_user_3667256__guitar-and-druns.mp3", "Rock · guitarra", "2:36"],
  ["freesound.org/569769__theojt__ethereal-guitar-theme.mp3", "Rock · guitarra", "1:20"],
  ["freemusicarchive.org/Loyalty Freak Music - GIGA METAL.mp3", "Rock · guitarra", "8:06"],
  ["freemusicarchive.org/Bauchamp - 130 guitare bellevue.mp3", "Rock · guitarra", "1:59"],
  ["freemusicarchive.org/Rhapsody - Rock and Roll.mp3", "Rock · guitarra", "4:18"],
  ["freemusicarchive.org/Loyalty Freak Music - SUPER METAL.mp3", "Rock · guitarra", "4:30"],
  ["freemusicarchive.org/File Under Toner - rock around the click.mp3", "Rock · guitarra", "2:50"],
  [
    "freemusicarchive.org/Monplaisir - 10 bucks guitar and dental floss strings #1.mp3",
    "Rock · guitarra",
    "2:59",
  ],
  [
    "chosic.com/Rafael_Archangel_-_22_-_Persistence_With_Beat-1(chosic.com).mp3",
    "Hip hop · beat",
    "5:19",
  ],
  [
    "chosic.com/Komiku_-_07_-_Boss_5__Im_not_afraid_of_you_I_can_beat_you_all_with_cobblestone(chosic.com).mp3",
    "Hip hop · beat",
    "5:21",
  ],
  ["chosic.com/Malaventura_-_10_-_Breeze_Funk(chosic.com).mp3", "Hip hop · beat", "5:28"],
  ["chosic.com/John-Bartmann-Another-Grappa-Monsieur_(chosic.com).mp3", "Hip hop · beat", "1:55"],
  ["chosic.com/Frederic_Lardon_-_07_-_Its_a_trap(chosic.com).mp3", "Hip hop · beat", "5:26"],
  ["freepd.com/Pantscrapper.mp3", "Hip hop · beat", "5:32"],
  ["freepd.com/Backbeat.mp3", "Hip hop · beat", "2:00"],
  ["freepd.com/Bollywood Groove.mp3", "Hip hop · beat", "6:15"],
  ["freepd.com/Beat One.mp3", "Hip hop · beat", "6:05"],
  ["freepd.com/Meditating Beat.mp3", "Hip hop · beat", "6:33"],
  ["freepd.com/Burning Trapezoid of Fire.mp3", "Hip hop · beat", "4:01"],
  ["freepd.com/Beat Thee.mp3", "Hip hop · beat", "8:08"],
  ["freesound.org/561282__freelncr__lo-fi-type-beat-freelncr.mp3", "Hip hop · beat", "6:26"],
  ["freesound.org/696246__davejf__dark-trap.mp3", "Hip hop · beat", "2:17"],
  ["freesound.org/689169__benderhover__retro-game-beat.mp3", "Hip hop · beat", "1:37"],
  ["freesound.org/450213__mareekmia__mareekmia-beat-loop-1.mp3", "Hip hop · beat", "3:26"],
  ["freesound.org/612139__warlightwolf__funky-house-music-22.mp3", "Hip hop · beat", "1:44"],
  [
    "freesound.org/437034__akirawakira__80-bpm-doom-industrial-groove.mp3",
    "Hip hop · beat",
    "2:15",
  ],
  ["freesound.org/512340__mistermender__upbeat-loop.mp3", "Hip hop · beat", "1:26"],
  ["freesound.org/544678__eliot-beats__rad-beats.mp3", "Hip hop · beat", "4:43"],
  ["freesound.org/455357__4cairnz__beatsnshits17.mp3", "Hip hop · beat", "7:31"],
  ["freesound.org/679123__benderhover__wavy-beat.mp3", "Hip hop · beat", "1:46"],
  ["freesound.org/609351__prime45__liquid-funk-short-version.mp3", "Hip hop · beat", "1:21"],
  ["freesound.org/412048__shortiefoeva2__making-up-soft-hip-hop.mp3", "Hip hop · beat", "5:22"],
  ["freesound.org/536250__cloud-10__hip-hop-sample-3.mp3", "Hip hop · beat", "3:19"],
  [
    "chosic.com/Dancefloor_is_Lava_-_07_-_Sound_like_old_guys_playing_the_sound_of_youth(chosic.com).mp3",
    "Pop · eletrônica",
    "7:19",
  ],
  [
    "chosic.com/Dancefloor_is_Lava_-_01_-_Why_Oh_You_Are_L_O_V_E(chosic.com).mp3",
    "Pop · eletrônica",
    "6:36",
  ],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_17_-_1911_-_Dance_of_the_Priestesses_of_Dagon_Saint-Sans(chosic.com).mp3",
    "Pop · eletrônica",
    "1:36",
  ],
  ["chosic.com/Komiku_-_09_-_Fetch_Dance(chosic.com).mp3", "Pop · eletrônica", "1:19"],
  ["chosic.com/Dancefloor_is_Lava_-_06_-_Control(chosic.com).mp3", "Pop · eletrônica", "2:08"],
  [
    "chosic.com/Dancefloor_is_Lava_-_02_-_Ok_All_Right_Yeah(chosic.com).mp3",
    "Pop · eletrônica",
    "7:51",
  ],
  ["chosic.com/Loyalty_Freak_Music_-_09_-_Shoepop(chosic.com).mp3", "Pop · eletrônica", "6:54"],
  ["chosic.com/Komiku_-_12_-_Action_Discovery(chosic.com).mp3", "Pop · eletrônica", "4:16"],
  ["chosic.com/Free_Tim_-_33_-_Griegs_Anitras_Dance(chosic.com).mp3", "Pop · eletrônica", "3:27"],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_10_-_1910_-_Hungarian_Dance(chosic.com).mp3",
    "Pop · eletrônica",
    "1:37",
  ],
  ["chosic.com/Komiku_-_64_-_First_Dance(chosic.com).mp3", "Pop · eletrônica", "3:30"],
  ["chosic.com/Komiku_-_20_-_Action_Techno(chosic.com).mp3", "Pop · eletrônica", "6:45"],
  [
    "chosic.com/Komiku_-_18_-_Ambiant_Obscur_Technology(chosic.com).mp3",
    "Pop · eletrônica",
    "6:33",
  ],
  [
    "chosic.com/Dancefloor_is_Lava_-_14_-_Souvenir_de_La_Boum_avec_Sophie_Marceau(chosic.com).mp3",
    "Pop · eletrônica",
    "8:16",
  ],
  ["freepd.com/Dance of the Tuba Plum Fairy.mp3", "Pop · eletrônica", "1:20"],
  ["freesound.org/333795__frankum__electronic-music-loop-m1.mp3", "Pop · eletrônica", "1:20"],
  ["freesound.org/588235__mehraniiii__mysterious-electronic-music.mp3", "Pop · eletrônica", "2:04"],
  [
    "freesound.org/385598__klavo1985__chave-in-spain-clubbing-by-kk.mp3",
    "Pop · eletrônica",
    "2:21",
  ],
  [
    "freesound.org/676998__snowfightstudios__fight-music-synth-tense-loop.mp3",
    "Pop · eletrônica",
    "2:11",
  ],
  ["freesound.org/569777__theojt__retro-electro.mp3", "Pop · eletrônica", "2:00"],
  ["freesound.org/645207__duisterwho__deephouse-music-loop.mp3", "Pop · eletrônica", "2:40"],
  ["freesound.org/395484__deleted_user_7306958__dance-electro.mp3", "Pop · eletrônica", "6:16"],
  ["freesound.org/698510__theojt__pop-background-music.mp3", "Pop · eletrônica", "1:50"],
  [
    "freesound.org/698690__dantethehater__mmo-theme-bgm-music-synth-retro.mp3",
    "Pop · eletrônica",
    "3:22",
  ],
  ["freesound.org/510803__theojt__electronica-techno.mp3", "Pop · eletrônica", "1:35"],
  ["freesound.org/705619__vannipat__progressive-house-track-music.mp3", "Pop · eletrônica", "2:39"],
  ["freesound.org/337309__frankum__electro-base-x1.mp3", "Pop · eletrônica", "1:20"],
  ["freesound.org/698094__theojt__electronic-dance-music.mp3", "Pop · eletrônica", "5:20"],
  ["freemusicarchive.org/Koi-discovery - Sigma-coincidence.mp3", "Pop · eletrônica", "5:55"],
  ["freemusicarchive.org/Koi-discovery - GODANDRAM.mp3.mp3", "Pop · eletrônica", "6:43"],
  ["freemusicarchive.org/Koi-discovery - Toxic.mp3", "Pop · eletrônica", "6:38"],
  ["freemusicarchive.org/Komiku - Pop City.mp3", "Pop · eletrônica", "4:06"],
  ["freemusicarchive.org/Koi-discovery - Irrational-Rain.mp3", "Pop · eletrônica", "7:34"],
  ["freemusicarchive.org/Koi-discovery - Onirique-Vibration.mp3", "Pop · eletrônica", "6:49"],
  ["freemusicarchive.org/Koi-discovery - The Horrible Thing.mp3", "Pop · eletrônica", "5:09"],
  ["freemusicarchive.org/Koi-discovery - Heptagone.mp3", "Pop · eletrônica", "7:14"],
  [
    "chosic.com/Brendan_Kinsella_-_Mozart_-_Piano_Sonata_in_B-flat_major_III_Allegretto_Grazioso(chosic.com).mp3",
    "Clássica · piano",
    "6:38",
  ],
  ["chosic.com/Kimiko_Ishizaka_-_01_-_Aria(chosic.com).mp3", "Clássica · piano", "8:10"],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_15_-_1910_-_The_Prima_Donna(chosic.com).mp3",
    "Clássica · piano",
    "2:02",
  ],
  [
    "chosic.com/Kimiko_Ishizaka_-_04_-_Variatio_3_a_1_Clav_Canone_allUnisuono(chosic.com).mp3",
    "Clássica · piano",
    "3:19",
  ],
  [
    "chosic.com/The_United_States_Army_Old_Guard_Fife_and_Drum_Corps_-_11_-_Fife_Feature_Fishers_Hornpipe_VariationGuilderoyRed_Haired_Boy(chosic.com).mp3",
    "Clássica · piano",
    "3:50",
  ],
  [
    "chosic.com/John_H_Glover-Kind_-_10_-_I_Do_Like_To_Be_Beside_The_Seaside_1907_piano_roll(chosic.com).mp3",
    "Clássica · piano",
    "2:38",
  ],
  [
    "chosic.com/Brendan_Kinsella_-_Mozart_-_Sonata_No_13_In_B_Flat_Major_K333_-_II_Andante_Cantabile(chosic.com).mp3",
    "Clássica · piano",
    "6:16",
  ],
  [
    "chosic.com/Brendan_Kinsella_-_02_-_Bach_-_Aria_Variata_BVW_989_-_Variation_No_2(chosic.com).mp3",
    "Clássica · piano",
    "3:50",
  ],
  [
    "chosic.com/Skidmore_College_Orchestra_-_13_-_Cum_mortuis_in_lingua_mortua_Andante_non_troppo_con_lamento(chosic.com).mp3",
    "Clássica · piano",
    "3:45",
  ],
  [
    "chosic.com/Brendan_Kinsella_-_03_-_Bach_-_Aria_Variata_BVW_989_-_Variation_No_3(chosic.com).mp3",
    "Clássica · piano",
    "2:21",
  ],
  [
    "chosic.com/James_Scott_-_01_-_Frog_Legs_Rag_1906_piano_roll(chosic.com).mp3",
    "Clássica · piano",
    "5:46",
  ],
  [
    "chosic.com/Daniel_Veesey_-_03_-_Sonata_No_1_in_F_Minor_Op_2_No_1_-_III_Menuetto_Allegretto(chosic.com).mp3",
    "Clássica · piano",
    "7:34",
  ],
  [
    "chosic.com/Carlos_Gardels_-_01_-_Bach_-_Book_I_Prelude_and_Fugue_No_8_in_E_Flat_Minor_BWV_853_Prelude(chosic.com).mp3",
    "Clássica · piano",
    "7:09",
  ],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_11_-_1910_-_LEncore(chosic.com).mp3",
    "Clássica · piano",
    "1:41",
  ],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_16_-_1910_-_The_Tattooed_Man-1(chosic.com).mp3",
    "Clássica · piano",
    "3:35",
  ],
  [
    "chosic.com/Karine_Gilanyan_-_Beethoven_-_Piano_Sonata_nr15_in_D_major_op28_Pastoral_-_III_Scherzo_Allegro_Vivace(chosic.com).mp3",
    "Clássica · piano",
    "2:28",
  ],
  [
    "chosic.com/Kimiko_Ishizaka_-_03_-_Variatio_2_a_1_Clav(chosic.com).mp3",
    "Clássica · piano",
    "3:24",
  ],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_18_-_1911_-_Dream_Medley_Naughty_Marietta_intermezzo(chosic.com).mp3",
    "Clássica · piano",
    "3:31",
  ],
  ["chosic.com/Aaron_Dunn_-_Sonata_No_1_-_Movement_1(chosic.com).mp3", "Clássica · piano", "5:31"],
  [
    "chosic.com/Aaron_Dunn_-_Goldberg_Variations_BWV_988_-_Aria(chosic.com).mp3",
    "Clássica · piano",
    "6:02",
  ],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_13_-_1910_-_Spanish(chosic.com).mp3",
    "Clássica · piano",
    "1:39",
  ],
  [
    "chosic.com/Skidmore_College_Orchestra_-_12_-_VIII_Catacombae_Sepulcrum_romanum_Largo(chosic.com).mp3",
    "Clássica · piano",
    "3:47",
  ],
  [
    "chosic.com/Kimiko_Ishizaka_-_09_-_Variatio_8_a_2_Clav(chosic.com).mp3",
    "Clássica · piano",
    "3:31",
  ],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_21_-_1912_-_The_Ameer(chosic.com).mp3",
    "Clássica · piano",
    "3:37",
  ],
  [
    "chosic.com/Brendan_Kinsella_-_Mozart_-_Sonata_No_13_In_B_Flat_Major_K333_-_I_Allegro(chosic.com).mp3",
    "Clássica · piano",
    "5:33",
  ],
  [
    "chosic.com/Victor_Herbert_Orchestra_-_22_-_1913_-_Chanson_Triste(chosic.com).mp3",
    "Clássica · piano",
    "4:34",
  ],
  [
    "chosic.com/Kimiko_Ishizaka_-_06_-_Variatio_5_a_1_ovvero_2_Clav(chosic.com).mp3",
    "Clássica · piano",
    "2:47",
  ],
  ["chosic.com/Lucas_Gonze_-_01_-_Death_Valley_Waltz(chosic.com).mp3", "Clássica · piano", "5:31"],
  [
    "chosic.com/The_United_States_Army_Old_Guard_Fife_and_Drum_Corps_-_09_-_Reveille_VariationDrum_CallSlow_ScotchQuick_ScotchYankee_DoodleMont(chosic.com).mp3",
    "Clássica · piano",
    "3:33",
  ],
  [
    "chosic.com/Karine_Gilanyan_-_Beethoven_-_Piano_Sonata_nr15_in_D_major_op28_Pastoral_-_I_Allegro(chosic.com).mp3",
    "Clássica · piano",
    "8:18",
  ],
  ["freesound.org/435511__1980793749__chinese-hubei-folk-songs.mp3", "Folk · acústica", "2:45"],
  ["freesound.org/522715__prime45__banjo-song.mp3", "Folk · acústica", "6:21"],
  [
    "freemusicarchive.org/Jaudas Society Orchestra - Medley of Country Dances.mp3",
    "Folk · acústica",
    "4:40",
  ],
  [
    "freemusicarchive.org/Charles Ross Taggart - Old Country Fiddler at the Telephone.mp3",
    "Folk · acústica",
    "6:15",
  ],
  ["freemusicarchive.org/Komiku - Merfolks Song.mp3", "Folk · acústica", "6:29"],
  [
    "freemusicarchive.org/oji - Britannia (voire la perfide Albion) [little acoustic ditty version].mp3",
    "Folk · acústica",
    "3:14",
  ],
  ["freemusicarchive.org/Komiku - Merfolk Music Box.mp3", "Folk · acústica", "2:46"],
  ["chosic.com/Komiku_-_08_-_Dreaming_of_you(chosic.com).mp3", "Ambiente · chill", "7:18"],
  [
    "chosic.com/John_Bartmann_-_12_-_Interstellar_Space(chosic.com).mp3",
    "Ambiente · chill",
    "4:22",
  ],
  ["chosic.com/Komiku_-_50_-_Chillin_Poupi(chosic.com).mp3", "Ambiente · chill", "1:47"],
  ["chosic.com/Rafael_Archangel_-_17_-_Sleep_Time(chosic.com).mp3", "Ambiente · chill", "4:34"],
  [
    "chosic.com/Soft_and_Furious_-_03_-_Granular_Dreams(chosic.com).mp3",
    "Ambiente · chill",
    "8:09",
  ],
  [
    "chosic.com/Soft_and_Furious_-_06_-_Superconnected_sleep(chosic.com).mp3",
    "Ambiente · chill",
    "7:14",
  ],
  ["chosic.com/Frederic_Lardon_-_04_-_Stay_Calm(chosic.com).mp3", "Ambiente · chill", "5:15"],
  ["chosic.com/Komiku_-_02_-_Chill_Out_Theme(chosic.com).mp3", "Ambiente · chill", "7:59"],
  ["chosic.com/Rafael_Archangel_-_07_-_Calm_Down(chosic.com).mp3", "Ambiente · chill", "7:32"],
  ["freepd.com/Ambient Bongos.mp3", "Ambiente · chill", "3:39"],
  ["freepd.com/Alien Spaceship Atmosphere.mp3", "Ambiente · chill", "2:35"],
  ["freepd.com/Landra's Dream.mp3", "Ambiente · chill", "3:47"],
  ["freepd.com/Dreams of Vain.mp3", "Ambiente · chill", "4:02"],
  ["freepd.com/River Meditation.mp3", "Ambiente · chill", "2:47"],
  ["freesound.org/569784__theojt__city-life-ambient.mp3", "Ambiente · chill", "3:16"],
  ["freesound.org/690296__lightmister__space-aspiration-remix.mp3", "Ambiente · chill", "4:33"],
  ["freesound.org/510801__theojt__ambient-empire.mp3", "Ambiente · chill", "1:19"],
  ["freesound.org/458084__doctor_dreamchip__2018-12-11-2.mp3", "Ambiente · chill", "5:10"],
  [
    "freesound.org/506495__drakensson__overlook-uplifting-ambient-loop.mp3",
    "Ambiente · chill",
    "3:15",
  ],
  ["freesound.org/519626__len0r__some-ambient.mp3", "Ambiente · chill", "1:36"],
  ["freesound.org/458089__doctor_dreamchip__2018-12-11-3.mp3", "Ambiente · chill", "5:51"],
  ["freesound.org/510800__theojt__underground-ambient.mp3", "Ambiente · chill", "1:37"],
  ["freesound.org/671900__bertsz__calm-background-music.mp3", "Ambiente · chill", "2:35"],
  ["freesound.org/489374__kennysvoice__nocturchillmach-60.mp3", "Ambiente · chill", "2:11"],
  ["freesound.org/511434__theojt__dark-ambient-music.mp3", "Ambiente · chill", "5:00"],
  ["freesound.org/259520__missteik__santos-dream.mp3", "Ambiente · chill", "4:24"],
  ["freesound.org/458086__doctor_dreamchip__2018-11-15.mp3", "Ambiente · chill", "3:29"],
  ["freesound.org/628866__lupitac93__underwater-dreams.mp3", "Ambiente · chill", "1:30"],
  ["chosic.com/John_Bartmann_-_07_-_African_Moon(chosic.com).mp3", "Global · reggae/world", "6:34"],
  [
    "chosic.com/John_Bartmann_-_06_-_Balkan_Gypsy_Party(chosic.com).mp3",
    "Global · reggae/world",
    "8:06",
  ],
  [
    "chosic.com/Reggae_Death_Squadtm_-_05_-_Rub_My_Face(chosic.com).mp3",
    "Global · reggae/world",
    "4:10",
  ],
  ["chosic.com/Malaventura_-_08_-_Sambaal(chosic.com).mp3", "Global · reggae/world", "2:58"],
  [
    "chosic.com/Frederic_Lardon_-_30_-_Kaotik_ice_cream_truck_reggae(chosic.com).mp3",
    "Global · reggae/world",
    "5:40",
  ],
  [
    "chosic.com/John_Bartmann_-_02_-_Happy_African_Village(chosic.com).mp3",
    "Global · reggae/world",
    "6:10",
  ],
  ["chosic.com/TRG_Banks_-_06_-_New_world(chosic.com).mp3", "Global · reggae/world", "7:01"],
  ["freepd.com/Sunday Dub.mp3", "Global · reggae/world", "3:30"],
  ["freesound.org/109433__cheesepuff__two-worlds-away.mp3", "Global · reggae/world", "3:06"],
  ["freesound.org/150853__markuslajer__reggae-sample.mp3", "Global · reggae/world", "2:00"],
  [
    "freemusicarchive.org/Soundtrack 4 Life - DUBSTEP ATTACK 6.mp3",
    "Global · reggae/world",
    "8:12",
  ],
  [
    "freemusicarchive.org/Pictures of the Floating World - Migration.mp3.mp3",
    "Global · reggae/world",
    "1:56",
  ],
  [
    "freemusicarchive.org/Victor Herbert Orchestra - 1909 - Rose of the World.mp3",
    "Global · reggae/world",
    "2:56",
  ],
  ["freemusicarchive.org/Komiku - The Upside Down World.mp3", "Global · reggae/world", "8:15"],
  ["freemusicarchive.org/John Bartmann - Balkan Gypsy Party.mp3", "Global · reggae/world", "8:06"],
  ["freemusicarchive.org/SUPERARE - Bad Girls Rule The World.mp3", "Global · reggae/world", "1:52"],
  [
    "freemusicarchive.org/Pictures of the Floating World - Circadian.mp3.mp3",
    "Global · reggae/world",
    "2:18",
  ],
  ["freemusicarchive.org/John Bartmann - Gypsy Doo Wop.mp3", "Global · reggae/world", "1:57"],
  [
    "freemusicarchive.org/Pictures of the Floating World - Cycles.mp3.mp3",
    "Global · reggae/world",
    "2:13",
  ],
  ["freemusicarchive.org/Zane Little - The World Is Ours.mp3", "Global · reggae/world", "8:00"],
  [
    "freemusicarchive.org/Frederic Lardon - Kaotik ice cream truck reggae.mp3",
    "Global · reggae/world",
    "5:38",
  ],
];

function parseSource(path: string): { title: string; composer: string } {
  const file = path.split("/").pop() ?? path;
  const base = file.replace(/(\.mp3)+$/i, "");
  let title = base.replace(/_/g, " ");
  let composer = "CC0";

  if (path.startsWith("chosic.com/")) {
    const parts = base.split("_-_");
    composer = (parts[0] ?? base).replace(/_/g, " ");
    title = parts
      .slice(1)
      .join("_-_")
      .replace(/_/g, " ")
      .replace(/\(chosic\.com\)$/i, "");
  } else if (path.startsWith("freemusicarchive.org/")) {
    const parts = base.split(" - ");
    if (parts.length > 1) {
      composer = parts[0] ?? "CC0";
      title = parts.slice(1).join(" - ");
    }
  } else if (path.startsWith("freesound.org/")) {
    const parts = base.split("__");
    if (parts.length >= 3) {
      composer = (parts[1] ?? "CC0").replace(/_/g, " ");
      title = parts.slice(2).join("__").replace(/_/g, " ").replace(/-/g, " ");
    }
  } else if (path.startsWith("freepd.com/")) composer = "FreePD";

  return { title: title.trim() || base, composer: composer.trim() || "CC0" };
}

export const soundSafariCatalog: ReelMusicTrack[] = seeds.map(([path, mood, duration], index) => {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const { title, composer } = parseSource(path);
  return {
    id: `cc0-${index + 1}`,
    title,
    mood,
    duration,
    asset: { url: `${BASE}${encoded}` },
    composer,
    sourceName: "SoundSafari CC0",
    sourceURL: `https://github.com/SoundSafari/CC0-1.0-Music/blob/main/${encoded}`,
    license: "CC0 1.0",
    licenseURL: LICENSE_URL,
  };
});
