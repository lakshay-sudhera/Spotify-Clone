let currfolder;
let currentSong = new Audio();
let songs;
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${ formattedMinutes }:${ formattedSeconds }`;
}

async function getsongs(folder) {
    
    currfolder=folder;
    let a=await fetch(folder);
    let response=await a.text();
    // console.log(response);
    
    let div=document.createElement("div");
    div.innerHTML=response;
    songs=[];
    let as=div.getElementsByTagName('a');
    for(let i=0;i<as.length;i++){
        const element=as[i];
        if(element.href.endsWith(".mp3")){
            // songs.push(element.href.split(/${folder}/)[1]);
            songs.push(element.href.split('http://127.0.0.1:3000/%5Csongs%5C')[1]);
        }
    }
    

    //show all songs in library section
    let songul=document.querySelector(".songslist").getElementsByTagName('ul')[0];
    songul.innerHTML="";
    for(let song of songs){
        songul.innerHTML=songul.innerHTML+`<li><img src="images/music.svg" width="34px">
        <div class="info">
            <div class="songname">${song.replaceAll("%20","").replaceAll("%5C"," ")}</div>
            <div class="songartist">Unknown Artist</div>
        </div>
        <div class="playnow">
            <img src="images/play.svg">
        </div>
    </li>`;
    }


    //add eventlistener to each song in library
    let arr=Array.from(document.querySelector(".songslist").getElementsByTagName("li"));
    arr.forEach((e)=>{
        e.addEventListener("click",function(item){
            
            console.log(e.querySelector(".info").firstElementChild.innerHTML.trim());
            e.querySelector(".playnow").getElementsByTagName('img')[0].src="images/pause.svg";
            setTimeout(() => {
                e.querySelector(".playnow").getElementsByTagName('img')[0].src="images/play.svg";
            }, 2000);
            
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
        })
    })
    return songs;
}

const playMusic = (track, pause = false) => {
    currentSong.src = '/songs/'+track
    if (!pause) {
        currentSong.play();
        play.src = "images/pause.svg";
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track)
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00"


}

async function displayAlbums() {
    let a=await fetch('http://127.0.0.1:3000/songs');
    let response=await a.text();
    
    let div=document.createElement('div');
    div.innerHTML=response;

    let as=div.getElementsByTagName('a');
    let cardContainer=document.querySelector(".cardContainer");
    let arr=Array.from(as);
    
    for (let index = 0; index < arr.length; index++) {
        const e = arr[index];
        
        
        if (e.href.includes("%5Csongs%5C") && !(e.href.includes(".htaccess")) && !(e.href.endsWith('.mp3'))) {
            
            let folder = e.href.split("%5C").slice(-2)[1]
            
            // Get the metadata of the folder
            let a = await fetch(`http://127.0.0.1:3000/songs/`+`${ folder }` +`info.json`)
            let response = await a.json();
            
            cardContainer.innerHTML = cardContainer.innerHTML + ` <div data-folder="${folder}" class="card">
            <div class="play">
                <img src="images/play.svg" alt="">
            </div>
            <img src="http://127.0.0.1:3000/songs/${folder}cover.jpg" alt="">
            <h2>${response.title}</h2>
            <p>${response.description}</p>
        </div>`
        }
    }
    // Load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            // console.log(item.currentTarget.dataset.folder);
            
            songs = await getsongs('http://127.0.0.1:3000/songs/'+`${item.currentTarget.dataset.folder}`)
            playMusic(songs[0]);

        })
    })
}

async function main() {
    // Get the list of all the songs
    
    
    await getsongs('http://127.0.0.1:3000/songs/')
    playMusic(songs[0], true)

    // Display all the albums on the page
    await displayAlbums()


    // Attach an event listener to play, next and previous
    let play=document.getElementById("play");
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "images/pause.svg"
        }
        else {
            currentSong.pause()
            play.src = "images/play.svg"
        }
    })
    // Add an event listener to previous
    let previous=document.getElementById("previous");
    previous.addEventListener("click", () => {
        currentSong.pause()
        console.log("Previous clicked")
        let index = songs.indexOf(currentSong.src.split("/songs/")[1])
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1])
        }
        else{
            playMusic(songs[0]);
        }
    })

    // Add an event listener to next
    let next=document.getElementById("next");
    next.addEventListener("click", () => {
        currentSong.pause()
        console.log("Next clicked")

        let index = songs.indexOf(currentSong.src.split("/songs/")[1])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
        else{
            playMusic(songs[songs.length-1])
        }
    })

    // Listen for timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =` ${ secondsToMinutesSeconds(currentSong.currentTime) } / ${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })

    // Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
        // document.querySelector(".left").style.transform='translateX(0px)';
    })

    // Add an event listener for close button
    document.querySelector(".close").addEventListener("click", () => {
        // document.querySelector(".left").style.transform='translateX(-300px)'
        document.querySelector(".left").style.left = "-120%"
    })


    // Add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        console.log("Setting volume to", e.target.value, "/ 100")
        currentSong.volume = parseInt(e.target.value) / 100
        if (currentSong.volume == 0) {
            document.querySelector(".volume>img").src ="images/mute.svg";
        }
        else{
            document.querySelector(".volume>img").src ="images/volume.svg";
        }
    })

    // Add event listener to mute the track
    document.querySelector(".volume>img").addEventListener("click", e => {
        if (e.target.src.includes("images/volume.svg")) {
            e.target.src = e.target.src.replace("images/volume.svg", "images/mute.svg")
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }
        else {
            e.target.src = e.target.src.replace("images/mute.svg", "images/volume.svg")
            currentSong.volume = .10;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }

    })





}

main()