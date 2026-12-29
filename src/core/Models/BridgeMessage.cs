using System.Text.Json;

namespace DCTPublisher.Core.Models;

public sealed record BridgeResponse(string Id, bool Success, object? Data = null, string? Error = null);
