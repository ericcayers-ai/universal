#!/usr/bin/env node
import process from "node:process";
import { runCli } from "../src/universal/cli.mjs";

const code = await runCli(process.argv.slice(2));
process.exitCode = code;
