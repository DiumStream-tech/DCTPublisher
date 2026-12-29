namespace DCTPublisher.Core.Models;

public sealed record AppSettings
{
    public string Theme { get; init; } = "system";
    public string Language { get; init; } = "auto";
    public bool SidebarCollapsed { get; init; }
    public string GameFolder { get; init; } = "";
}
