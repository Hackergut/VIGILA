"use client";
import { Shell } from "../../components/Shell";
import { MalwareSection, AttackMap } from "../../components/sections";
export default function Page(){return <Shell eyebrow="ATTACKS" title="Attacks blocked live." lead="Safe simulations: SSH brute force, XSS, tracker exfiltration, ransomware behaviour, cryptominer."><MalwareSection onCallback={()=>window.location.assign("/contact")}/><AttackMap onCallback={()=>window.location.assign("/contact")}/></Shell>;}
