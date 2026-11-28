// Test builds only (Debug, and the synthetic and debug .ipa: MIOUK_PROBE, scripts/ios.mjs); never in a release.
#if DEBUG || MIOUK_PROBE
import Capacitor
import Foundation

/// The Fase 1 checks (Probe.swift) for the hidden dev screen.
@objc(MioukProbePlugin)
public class MioukProbePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MioukProbePlugin"
    public let jsName = "MioukProbe"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
    ]

    @objc func status(_ call: CAPPluginCall) {
        Probe.status { call.resolve($0) }
    }

    /// Writes the check values and schedules the test notifications (asks for permission once).
    @objc func write(_ call: CAPPluginCall) {
        Probe.write()
        Probe.scheduleNotifications { granted in call.resolve(["notifications": granted]) }
    }

    @objc func clear(_ call: CAPPluginCall) {
        Probe.clear()
        call.resolve()
    }
}
#endif
